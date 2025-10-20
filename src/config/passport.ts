import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { createUser } from "../services/user.service";
import { prisma } from "../utils/prismaClient";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: "/auth/google/callback",
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const { id: googleId, emails, displayName: name, photos } = profile;

        if (!emails || !emails[0]?.value) {
          return done(new Error("Email not provided by Google"));
        }

        const email = emails[0].value;
        const picture = photos && photos[0] ? photos[0].value : null;

        let user = await prisma.user.findUnique({
          where: { googleId },
        });

        if (!user) {
          user = await createUser({
            googleId,
            name,
            email,
            picture,
          });
        }

        return done(null, user);
      } catch (error) {
        return done(error as Error);
      }
    }
  )
);

// serialize/deserialize (لحفظ واستعادة الجلسة)

passport.serializeUser((user: any, done) => {
  done(null, user.id); // تخزين معرف المستخدم فقط في الجلسة
});

passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    done(null, user);
  } catch (error) {
    done(error as Error, null);
  }
});
