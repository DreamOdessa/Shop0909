import { Express, RequestHandler } from "express";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends User {}
  }
}

const scryptAsync = promisify(scrypt);

// Password hashing
async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string): Promise<boolean> {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// SMS/Email verification mock (replace with real service)
async function sendVerificationCode(emailOrPhone: string, code: string): Promise<boolean> {
  console.log(`Verification code for ${emailOrPhone}: ${code}`);
  // In production, integrate with SMS service (Twilio) or email service
  return true;
}

function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function isEmail(emailOrPhone: string): boolean {
  return emailOrPhone.includes("@");
}

// Check if user is admin
function isAdmin(email?: string): boolean {
  return email === 'denyakray@gmail.com';
}

export function setupAuth(app: Express) {
  // Session configuration
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  app.set("trust proxy", 1);
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dream-secret-key',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: sessionTtl,
    },
  }));

  app.use(passport.initialize());
  app.use(passport.session());

  // Local Strategy
  passport.use(new LocalStrategy({
    usernameField: 'emailOrPhone',
    passwordField: 'password'
  }, async (emailOrPhone, password, done) => {
    try {
      const user = await storage.getUserByEmailOrPhone(emailOrPhone);
      if (!user || !user.password) {
        return done(null, false, { message: "Неправильні дані для входу" });
      }

      if (!user.isVerified) {
        return done(null, false, { message: "Аккаунт не підтверджений" });
      }

      const isValidPassword = await comparePasswords(password, user.password);
      if (!isValidPassword) {
        return done(null, false, { message: "Неправильні дані для входу" });
      }

      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }));

  // Google Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/api/auth/google/callback"
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await storage.getUserByGoogleId(profile.id);
        
        if (!user) {
          // Create new user
          const email = profile.emails?.[0]?.value;
          const role = isAdmin(email) ? "admin" : "user";
          
          user = await storage.createUser({
            googleId: profile.id,
            email: email,
            firstName: profile.name?.givenName || '',
            lastName: profile.name?.familyName || '',
            profileImageUrl: profile.photos?.[0]?.value,
            role: role,
            isVerified: true,
          });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }));
  }

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { emailOrPhone, password, firstName, lastName } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmailOrPhone(emailOrPhone);
      if (existingUser) {
        return res.status(400).json({ message: "Користувач вже існує" });
      }

      // Generate verification code
      const verificationCode = generateVerificationCode();
      const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Hash password
      const hashedPassword = await hashPassword(password);
      
      // Determine role
      const role = isAdmin(isEmail(emailOrPhone) ? emailOrPhone : undefined) ? "admin" : "user";

      // Create user
      const userData: any = {
        password: hashedPassword,
        firstName,
        lastName,
        verificationCode,
        verificationExpiry,
        role,
        isVerified: false,
      };

      if (isEmail(emailOrPhone)) {
        userData.email = emailOrPhone;
      } else {
        userData.phone = emailOrPhone;
      }

      const user = await storage.createUser(userData);
      
      // Send verification code
      await sendVerificationCode(emailOrPhone, verificationCode);

      res.status(201).json({ 
        message: "Код підтвердження надіслано", 
        userId: user.id,
        type: isEmail(emailOrPhone) ? 'email' : 'phone'
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Помилка реєстрації" });
    }
  });

  app.post('/api/auth/verify', async (req, res) => {
    try {
      const { userId, code } = req.body;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "Користувач не знайдений" });
      }

      if (user.isVerified) {
        return res.status(400).json({ message: "Аккаунт вже підтверджений" });
      }

      if (!user.verificationCode || !user.verificationExpiry) {
        return res.status(400).json({ message: "Код підтвердження не знайдений" });
      }

      if (new Date() > user.verificationExpiry) {
        return res.status(400).json({ message: "Код підтвердження прострочений" });
      }

      if (user.verificationCode !== code) {
        return res.status(400).json({ message: "Неправильний код" });
      }

      // Verify user
      await storage.verifyUser(userId);

      req.login(user, (err) => {
        if (err) {
          console.error("Login error:", err);
          return res.status(500).json({ message: "Помилка входу" });
        }
        res.json({ message: "Аккаунт підтверджено", user });
      });
    } catch (error) {
      console.error("Verification error:", error);
      res.status(500).json({ message: "Помилка підтвердження" });
    }
  });

  app.post('/api/auth/resend-code', async (req, res) => {
    try {
      const { userId } = req.body;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "Користувач не знайдений" });
      }

      if (user.isVerified) {
        return res.status(400).json({ message: "Аккаунт вже підтверджений" });
      }

      // Generate new verification code
      const verificationCode = generateVerificationCode();
      const verificationExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await storage.updateVerificationCode(userId, verificationCode, verificationExpiry);

      // Send verification code
      const emailOrPhone = user.email || user.phone;
      if (emailOrPhone) {
        await sendVerificationCode(emailOrPhone, verificationCode);
      }

      res.json({ message: "Код надіслано повторно" });
    } catch (error) {
      console.error("Resend code error:", error);
      res.status(500).json({ message: "Помилка надсилання коду" });
    }
  });

  app.post('/api/auth/login', (req, res, next) => {
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Помилка сервера" });
      }
      if (!user) {
        return res.status(400).json({ message: info?.message || "Неправильні дані" });
      }
      
      req.login(user, (loginErr) => {
        if (loginErr) {
          return res.status(500).json({ message: "Помилка входу" });
        }
        res.json({ message: "Успішний вхід", user });
      });
    })(req, res, next);
  });

  // Google OAuth routes
  app.get('/api/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
  
  app.get('/api/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/' }),
    (req, res) => {
      res.redirect('/');
    }
  );

  app.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Помилка виходу" });
      }
      res.json({ message: "Успішний вихід" });
    });
  });

  app.get('/api/auth/user', (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  });
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

export const isAdminMiddleware: RequestHandler = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = req.user as User;
  if (user.role === "admin") {
    return next();
  }
  res.status(403).json({ message: "Admin access required" });
};