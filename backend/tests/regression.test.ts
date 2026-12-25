/**
 * Regression tests for checkout, returns, store access, and email gating.
 * Uses a disposable local Postgres database and fictional stores/medicines only.
 * Does not contact PayU, live SMTP, OAuth, or any production host.
 */
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn, ChildProcess } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import path from "node:path";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-medledger";
process.env.DATA_KEY_B64 =
  process.env.DATA_KEY_B64 || randomBytes(32).toString("base64");
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://medledger:medledger@127.0.0.1:5432/medledger_test";
process.env.MAIL_STUB = "1";
process.env.SMTP_HOST = "127.0.0.1";
process.env.SMTP_PORT = "1";
process.env.SMTP_USER = "noreply@example.test";
process.env.SMTP_PASS = "unused";
process.env.EMAIL_FROM = "MedLedger Test <noreply@example.test>";
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.BACKEND_URL = "http://localhost:3000";
process.env.PAYU_MERCHANT_KEY = "test-merchant";
process.env.PAYU_SALT = "test-salt";
process.env.PAYU_BASE_URL = "http://127.0.0.1:9";
delete process.env.EMAIL_API_KEY;

type Json = Record<string, any>;

let prisma: any;
let signJwt: (payload: object) => string;
let hashPassword: (plain: string) => Promise<string>;
let server: http.Server;
let baseUrl: string;

const ids = {
  storeA: "",
  storeB: "",
  ownerA: "",
  managerA: "",
  staffA: "",
  readOnlyA: "",
  ownerB: "",
  supplierUser: "",
  supplier: "",
  medicineA: "",
  medicineB: "",
  expiredBatch: "",
  earlyBatch: "",
  lateBatch: "",
  returnBatch: "",
};

function authHeader(userId: string) {
  return { Authorization: `Bearer ${signJwt({ sub: userId })}` };
}

async function api(
  method: string,
  urlPath: string,
  opts: {
    tokenUser?: string;
    storeId?: string;
    body?: unknown;
    headers?: Record<string, string>;
  } = {},
) {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    ...(opts.headers || {}),
  };
  if (opts.tokenUser) Object.assign(headers, authHeader(opts.tokenUser));
  if (opts.storeId) headers["x-store-id"] = opts.storeId;

  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers,
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  const text = await res.text();
  let json: Json | null = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, json, text, headers: res.headers };
}

async function seedUser(username: string, email: string, globalRole?: string) {
  return prisma.user.create({
    data: {
      username,
      email,
      passwordHash: await hashPassword("fictional-pass"),
      isActive: true,
      isverified: true,
      globalRole: globalRole ?? null,
    },
  });
}

before(async () => {
  const prismaMod = await import("../lib/prisma");
  prisma = prismaMod.default;
  const auth = await import("../lib/auth");
  signJwt = auth.signJwt;
  hashPassword = auth.hashPassword;
  const app = (await import("../app")).default;

  await prisma.activityLog.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.saleItem.deleteMany();
  await prisma.receipt.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.inventoryBatch.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.supplierRequest.deleteMany();
  await prisma.supplierStore.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.userStoreRole.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const suffix = randomUUID().slice(0, 8);
  const ownerA = await seedUser(
    `owner-a-${suffix}`,
    `owner-a-${suffix}@example.test`,
  );
  const managerA = await seedUser(
    `manager-a-${suffix}`,
    `manager-a-${suffix}@example.test`,
  );
  const staffA = await seedUser(
    `staff-a-${suffix}`,
    `staff-a-${suffix}@example.test`,
  );
  const readOnlyA = await seedUser(
    `reader-a-${suffix}`,
    `reader-a-${suffix}@example.test`,
  );
  const ownerB = await seedUser(
    `owner-b-${suffix}`,
    `owner-b-${suffix}@example.test`,
  );
  const supplierUser = await seedUser(
    `supplier-${suffix}`,
    `supplier-${suffix}@example.test`,
    "SUPPLIER",
  );

  const storeA = await prisma.store.create({
    data: {
      name: `Fictional Pharmacy A ${suffix}`,
      slug: `fictional-a-${suffix}`,
    },
  });
  const storeB = await prisma.store.create({
    data: {
      name: `Fictional Pharmacy B ${suffix}`,
      slug: `fictional-b-${suffix}`,
    },
  });

  await prisma.userStoreRole.createMany({
    data: [
      { userId: ownerA.id, storeId: storeA.id, role: "STORE_OWNER" },
      { userId: managerA.id, storeId: storeA.id, role: "MANAGER" },
      { userId: staffA.id, storeId: storeA.id, role: "STAFF" },
      { userId: readOnlyA.id, storeId: storeA.id, role: "READ_ONLY" },
      { userId: ownerB.id, storeId: storeB.id, role: "STORE_OWNER" },
    ],
  });

  const supplier = await prisma.supplier.create({
    data: {
      name: `Fictional Supplier ${suffix}`,
      userId: supplierUser.id,
    },
  });

  const medicineA = await prisma.medicine.create({
    data: {
      storeId: storeA.id,
      brandName: "Fictionalcetamol",
      genericName: " fictional-paracetamol",
      strength: "500mg",
      uom: "tablet",
    },
  });
  const medicineB = await prisma.medicine.create({
    data: {
      storeId: storeB.id,
      brandName: "OtherStoreol",
      genericName: "other-store-med",
      strength: "250mg",
      uom: "tablet",
    },
  });

  const now = Date.now();
  const expiredBatch = await prisma.inventoryBatch.create({
    data: {
      storeId: storeA.id,
      medicineId: medicineA.id,
      batchNumber: "EXP-OLD",
      qtyReceived: 10,
      qtyAvailable: 10,
      expiryDate: new Date(now - 7 * 24 * 60 * 60 * 1000),
      mrp: 10,
    },
  });
  const earlyBatch = await prisma.inventoryBatch.create({
    data: {
      storeId: storeA.id,
      medicineId: medicineA.id,
      batchNumber: "FEFO-EARLY",
      qtyReceived: 5,
      qtyAvailable: 5,
      expiryDate: new Date(now + 10 * 24 * 60 * 60 * 1000),
      mrp: 12,
    },
  });
  const lateBatch = await prisma.inventoryBatch.create({
    data: {
      storeId: storeA.id,
      medicineId: medicineA.id,
      batchNumber: "FEFO-LATE",
      qtyReceived: 20,
      qtyAvailable: 20,
      expiryDate: new Date(now + 90 * 24 * 60 * 60 * 1000),
      mrp: 15,
    },
  });
  const returnBatch = await prisma.inventoryBatch.create({
    data: {
      storeId: storeA.id,
      medicineId: medicineA.id,
      batchNumber: "RET-1",
      qtyReceived: 8,
      qtyAvailable: 8,
      expiryDate: new Date(now + 40 * 24 * 60 * 60 * 1000),
      mrp: 11,
    },
  });
  await prisma.inventoryBatch.create({
    data: {
      storeId: storeB.id,
      medicineId: medicineB.id,
      batchNumber: "B-1",
      qtyReceived: 9,
      qtyAvailable: 9,
      expiryDate: new Date(now + 40 * 24 * 60 * 60 * 1000),
      mrp: 9,
    },
  });

  ids.storeA = storeA.id;
  ids.storeB = storeB.id;
  ids.ownerA = ownerA.id;
  ids.managerA = managerA.id;
  ids.staffA = staffA.id;
  ids.readOnlyA = readOnlyA.id;
  ids.ownerB = ownerB.id;
  ids.supplierUser = supplierUser.id;
  ids.supplier = supplier.id;
  ids.medicineA = medicineA.id;
  ids.medicineB = medicineB.id;
  ids.expiredBatch = expiredBatch.id;
  ids.earlyBatch = earlyBatch.id;
  ids.lateBatch = lateBatch.id;
  ids.returnBatch = returnBatch.id;

  server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  if (!addr || typeof addr === "string")
    throw new Error("failed to bind test server");
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
  if (prisma) await prisma.$disconnect();
  try {
    const { notificationQueue } = await import("../lib/queue");
    await notificationQueue.close();
  } catch {
    // Redis is optional for these tests.
  }
});

describe("checkout access and inventory rules", () => {
  it("denies READ_ONLY checkout and allows STORE_OWNER, MANAGER, and STAFF", async () => {
    const body = {
      items: [{ medicineId: ids.medicineA, qty: 1 }],
      paymentMethod: "ONLINE",
    };

    const denied = await api("POST", "/api/v1/dashboard/sales/checkout", {
      tokenUser: ids.readOnlyA,
      storeId: ids.storeA,
      body,
    });
    assert.equal(denied.status, 403);

    for (const userId of [ids.ownerA, ids.managerA, ids.staffA]) {
      const allowed = await api("POST", "/api/v1/dashboard/sales/checkout", {
        tokenUser: userId,
        storeId: ids.storeA,
        body,
      });
      assert.equal(allowed.status, 200, allowed.text);
      assert.equal(allowed.json?.success, true);
    }
  });

  it("rejects fractional and non-integer quantity strings", async () => {
    for (const qty of ["1.9", "2abc", "1e2", 1.9, 0, -2]) {
      const res = await api("POST", "/api/v1/dashboard/sales/checkout", {
        tokenUser: ids.staffA,
        storeId: ids.storeA,
        body: {
          items: [{ medicineId: ids.medicineA, qty }],
          paymentMethod: "ONLINE",
        },
      });
      assert.equal(
        res.status,
        400,
        `qty ${JSON.stringify(qty)} should be rejected`,
      );
    }
  });

  it("excludes expired batches and sells FEFO from the earliest non-expired batch", async () => {
    const expiredBefore = await prisma.inventoryBatch.findUnique({
      where: { id: ids.expiredBatch },
    });
    const earlyBefore = await prisma.inventoryBatch.findUnique({
      where: { id: ids.earlyBatch },
    });
    const lateBefore = await prisma.inventoryBatch.findUnique({
      where: { id: ids.lateBatch },
    });

    const res = await api("POST", "/api/v1/dashboard/sales/checkout", {
      tokenUser: ids.staffA,
      storeId: ids.storeA,
      body: {
        items: [{ medicineId: ids.medicineA, qty: 2 }],
        paymentMethod: "ONLINE",
      },
    });
    assert.equal(res.status, 200, res.text);

    const expiredAfter = await prisma.inventoryBatch.findUnique({
      where: { id: ids.expiredBatch },
    });
    const earlyAfter = await prisma.inventoryBatch.findUnique({
      where: { id: ids.earlyBatch },
    });
    const lateAfter = await prisma.inventoryBatch.findUnique({
      where: { id: ids.lateBatch },
    });

    assert.equal(expiredAfter.qtyAvailable, expiredBefore.qtyAvailable);
    assert.equal(earlyAfter.qtyAvailable, earlyBefore.qtyAvailable - 2);
    assert.equal(lateAfter.qtyAvailable, lateBefore.qtyAvailable);
  });
});

describe("store context fail-closed", () => {
  it("returns 403 when x-store-id is invalid or belongs to another store", async () => {
    const invalid = await api("POST", "/api/v1/dashboard/sales/checkout", {
      tokenUser: ids.ownerA,
      storeId: "not-a-real-store",
      body: {
        items: [{ medicineId: ids.medicineA, qty: 1 }],
        paymentMethod: "ONLINE",
      },
    });
    assert.equal(invalid.status, 403);

    const foreign = await api("POST", "/api/v1/dashboard/sales/checkout", {
      tokenUser: ids.ownerA,
      storeId: ids.storeB,
      body: {
        items: [{ medicineId: ids.medicineA, qty: 1 }],
        paymentMethod: "ONLINE",
      },
    });
    assert.equal(foreign.status, 403);
  });
});

describe("email API key fail-closed", () => {
  it("rejects email routes when EMAIL_API_KEY is unset", async () => {
    delete process.env.EMAIL_API_KEY;
    const res = await api("POST", "/api/v1/email/send", {
      body: { email: "nobody@example.test", subject: "x", html: "<p>x</p>" },
      headers: { "x-api-key": "anything" },
    });
    assert.equal(res.status, 401);
  });

  it("rejects a missing or mismatched key and accepts a matching key without sending real mail", async () => {
    process.env.EMAIL_API_KEY = "test-email-key";
    const missing = await api("POST", "/api/v1/email/send", {
      body: { email: "nobody@example.test", subject: "x", html: "<p>x</p>" },
    });
    assert.equal(missing.status, 401);

    const mismatch = await api("POST", "/api/v1/email/send", {
      body: { email: "nobody@example.test", subject: "x", html: "<p>x</p>" },
      headers: { "x-api-key": "wrong-key" },
    });
    assert.equal(mismatch.status, 401);

    const ok = await api("POST", "/api/v1/email/send", {
      body: { email: "nobody@example.test", subject: "x", html: "<p>x</p>" },
      headers: { "x-api-key": "test-email-key" },
    });
    assert.equal(ok.status, 200, ok.text);
    delete process.env.EMAIL_API_KEY;
  });
});

describe("returns", () => {
  it("rejects unknown, insufficient, wrong-store batches and medicines from another store", async () => {
    const unknownBatch = await api("POST", "/api/v1/dashboard/return", {
      tokenUser: ids.ownerA,
      storeId: ids.storeA,
      body: {
        supplierId: ids.supplier,
        items: [
          {
            medicineId: ids.medicineA,
            quantity: 1,
            inventoryBatchId: randomUUID(),
          },
        ],
      },
    });
    assert.equal(unknownBatch.status, 400);

    const insufficient = await api("POST", "/api/v1/dashboard/return", {
      tokenUser: ids.ownerA,
      storeId: ids.storeA,
      body: {
        supplierId: ids.supplier,
        items: [
          {
            medicineId: ids.medicineA,
            quantity: 999,
            inventoryBatchId: ids.returnBatch,
          },
        ],
      },
    });
    assert.equal(insufficient.status, 400);

    const otherStoreBatch = await prisma.inventoryBatch.findFirst({
      where: { storeId: ids.storeB },
    });
    const wrongStore = await api("POST", "/api/v1/dashboard/return", {
      tokenUser: ids.ownerA,
      storeId: ids.storeA,
      body: {
        supplierId: ids.supplier,
        items: [
          {
            medicineId: ids.medicineA,
            quantity: 1,
            inventoryBatchId: otherStoreBatch.id,
          },
        ],
      },
    });
    assert.equal(wrongStore.status, 400);

    const foreignMedicine = await api("POST", "/api/v1/dashboard/return", {
      tokenUser: ids.ownerA,
      storeId: ids.storeA,
      body: {
        supplierId: ids.supplier,
        items: [
          {
            medicineId: ids.medicineB,
            quantity: 1,
            inventoryBatchId: ids.returnBatch,
          },
        ],
      },
    });
    assert.equal(foreignMedicine.status, 400);

    const requests = await prisma.supplierRequest.count({
      where: { storeId: ids.storeA },
    });
    assert.equal(requests, 0);

    const batch = await prisma.inventoryBatch.findUnique({
      where: { id: ids.returnBatch },
    });
    assert.equal(batch.qtyAvailable, 8);
  });

  it("creates a return transactionally and fulfills it only once under concurrency", async () => {
    const created = await api("POST", "/api/v1/dashboard/return", {
      tokenUser: ids.managerA,
      storeId: ids.storeA,
      body: {
        supplierId: ids.supplier,
        items: [
          {
            medicineId: ids.medicineA,
            quantity: 3,
            inventoryBatchId: ids.returnBatch,
          },
        ],
      },
    });
    assert.equal(created.status, 200, created.text);
    const requestId = created.json?.data?.request?.id;
    assert.ok(requestId);

    const batch = await prisma.inventoryBatch.findUnique({
      where: { id: ids.returnBatch },
    });
    assert.equal(batch.qtyAvailable, 5);

    const fulfill = () =>
      api("POST", `/api/v1/supplier-requests/requests/${requestId}/fulfill`, {
        tokenUser: ids.supplierUser,
        body: {},
      });

    const [first, second] = await Promise.all([fulfill(), fulfill()]);
    const statuses = [first.status, second.status].sort((a, b) => a - b);
    assert.equal(statuses[0], 200);
    assert.ok(
      statuses[1] === 409 || statuses[1] === 400,
      `second fulfill status ${statuses[1]}`,
    );
    assert.notEqual(first.status === 200 && second.status === 200, true);

    const stored = await prisma.supplierRequest.findUnique({
      where: { id: requestId },
    });
    assert.equal(stored.status, "FULFILLED");
  });
});

describe("SMTP failure does not crash the API", () => {
  it("keeps serving after a failed mail send", async () => {
    const port = 3100 + Math.floor(Math.random() * 200);
    const child: ChildProcess = spawn(
      process.execPath,
      ["--require", "ts-node/register", path.join(__dirname, "..", "index.ts")],
      {
        cwd: path.join(__dirname, ".."),
        env: {
          ...process.env,
          PORT: String(port),
          MAIL_STUB: "0",
          EMAIL_API_KEY: "crash-test-key",
          SMTP_HOST: "127.0.0.1",
          SMTP_PORT: "1",
          SMTP_USER: "noreply@example.test",
          SMTP_PASS: "unused",
          TS_NODE_TRANSPILE_ONLY: "1",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    const started = await new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => resolve(false), 20000);
      const onData = (buf: Buffer) => {
        if (
          buf.toString().includes("SYSTEM ONLINE") ||
          buf.toString().includes(`PORT ${port}`)
        ) {
          clearTimeout(timer);
          resolve(true);
        }
      };
      child.stdout?.on("data", onData);
      child.stderr?.on("data", onData);
      child.on("exit", () => {
        clearTimeout(timer);
        resolve(false);
      });
    });
    assert.equal(started, true, "API process failed to start");

    try {
      const send = await fetch(`http://127.0.0.1:${port}/api/v1/email/send`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": "crash-test-key",
        },
        body: JSON.stringify({
          email: "nobody@example.test",
          subject: "smtp-fail",
          html: "<p>fail</p>",
        }),
      });
      assert.ok(send.status >= 400);

      await new Promise((r) => setTimeout(r, 500));
      const health = await fetch(`http://127.0.0.1:${port}/health`);
      assert.equal(health.status, 200);
      assert.equal(child.exitCode, null);
    } finally {
      child.kill("SIGTERM");
    }
  });
});
