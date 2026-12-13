import { jest } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

let mongoServer;

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret";
process.env.JWT_EXPIRES_IN = "1d";
process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret";
process.env.REFRESH_TOKEN_EXPIRES_IN = "7d";
process.env.GEMINI_API_KEY = "test-gemini-key";
process.env.CLOUDINARY_CLOUD_NAME = "test";
process.env.CLOUDINARY_API_KEY = "test";
process.env.CLOUDINARY_API_SECRET = "test";

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  process.env.MONGODB_URI = uri;

  await mongoose.connect(uri, {
    autoIndex: true,
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// Silence logger during tests
jest.unstable_mockModule("../src/services/logger.service.js", () => ({
  default: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
    http: jest.fn(),
  },
  stream: {
    write: jest.fn(),
  },
}));

// Mock Cloudinary
jest.unstable_mockModule("../src/config/cloudinary.js", () => ({
  default: {
    uploader: {
      upload: jest.fn().mockResolvedValue({ secure_url: "https://test.cloudinary.com/test.jpg", public_id: "test" }),
      destroy: jest.fn().mockResolvedValue({ result: "ok" }),
    },
  },
}));

// Mock Nodemailer
jest.unstable_mockModule("nodemailer", () => {
  const createTransport = jest.fn(() => ({
    sendMail: jest.fn().mockResolvedValue({ messageId: "test-message-id" }),
    verify: jest.fn().mockResolvedValue(true),
  }));
  return { default: { createTransport }, createTransport };
});

// Mock Google AI
jest.unstable_mockModule("../src/config/googleAI.js", () => ({
  default: {
    models: {
      generateContent: jest.fn().mockResolvedValue({ text: "Test AI response" }),
      generateContentStream: jest.fn().mockImplementation(async function* () {
        yield { text: "Test " };
        yield { text: "AI " };
        yield { text: "response" };
      }),
    },
  },
}));

// Global test utilities
global.testUtils = {
  createTestUser: (overrides = {}) => ({
    firstName: "Test",
    lastName: "User",
    email: `test${Date.now()}@example.com`,
    password: "Test@123456",
    role: "patient",
    ...overrides,
  }),

  createTestDoctor: (overrides = {}) => ({
    firstName: "Dr",
    lastName: "Test",
    email: `doctor${Date.now()}@example.com`,
    password: "Test@123456",
    role: "doctor",
    ...overrides,
  }),

  createTestAdmin: (overrides = {}) => ({
    firstName: "Admin",
    lastName: "Test",
    email: `admin${Date.now()}@example.com`,
    password: "Test@123456",
    role: "admin",
    isVerified: true,
    ...overrides,
  }),
};