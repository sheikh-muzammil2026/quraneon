import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

let client;
if (!global._mongoClientNextInstance) {
  client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });
  global._mongoClientNextInstance = client;
} else {
  client = global._mongoClientNextInstance;
}

const db = client.db("imadrasah");

export function getTeacherApplicationsCollection() {
  return db.collection("teacher_applications");
}

export function getCourseEnrollmentsCollection() {
  return db.collection("course_enrollments");
}

export function getUsersCollection() {
  return db.collection("users");
}

export function getAttendanceCollection() {
  return db.collection("attendance_records");
}

export function getMonthlyReportsCollection() {
  return db.collection("monthly_reports");
}

export function getAssignmentsCollection() {
  return db.collection("assignments");
}

export function getSubmissionsCollection() {
  return db.collection("submissions");
}

export function getAuditLogsCollection() {
  return db.collection("audit_logs");
}

export function getGalleryCollection() {
  return db.collection("gallery");
}

export function getCoursesCollection() {
  return db.collection("courses");
}

export function getEbooksCollection() {
  return db.collection("ebooks");
}

export function getEmailVerificationsCollection() {
  return db.collection("email_verifications");
}

export function getEmailOtpsCollection() {
  return db.collection("email_otps");
}

let emailOtpsTtlInitialized = false;
export async function initEmailOtpsTTLIndex() {
  if (emailOtpsTtlInitialized) return;
  try {
    const collection = getEmailOtpsCollection();
    // Auto-delete OTP records as soon as their expiresAt timestamp passes
    await collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => {});
    await collection.createIndex({ email: 1, purpose: 1 }).catch(() => {});
    emailOtpsTtlInitialized = true;
  } catch (err) {
    console.error("Error creating TTL index on email_otps:", err);
  }
}

export function getConversationsCollection() {
  return db.collection("conversations");
}

export function getMessagesCollection() {
  return db.collection("messages");
}

export function getContactPermissionsCollection() {
  return db.collection("contact_permissions");
}

export function getTeacherStudentAssignmentsCollection() {
  return db.collection("teacher_student_assignments");
}

export function getFinanceCategoriesCollection() {
  return db.collection("finance_categories");
}

export function getFinanceTransactionsCollection() {
  return db.collection("finance_transactions");
}

export const DEFAULT_FINANCE_CATEGORIES = [
  // Income Categories
  { name: "কোর্স ফি ও ভর্তি আয়", type: "income", description: "শিক্ষার্থীদের নিয়মিত কোর্স ও সেমিস্টার ফি", isActive: true },
  { name: "সদকা ও সাধারণ অনুদান", type: "income", description: "শুভাকাঙ্ক্ষীদের সাধারণ ও এককালীন দান", isActive: true },
  { name: "কিতাব ও প্রকাশনা হাদিয়া", type: "income", description: "ডিজিটাল ও মুদ্রিত শিক্ষা উপকরণ ফি", isActive: true },
  { name: "বিবিধ আয়", type: "income", description: "অন্যান্য প্রাতিষ্ঠানিক সেবা ও বিবিধ প্রাপ্তি", isActive: true },
  // Expense Categories
  { name: "শিক্ষকদের বেতন ও হাদিয়া", type: "expense", description: "বিজ্ঞ উস্তাদ ও শিক্ষিকাদের মাসিক পারিশ্রমিক", isActive: true },
  { name: "সার্ভার, ডোমেন ও সফটওয়্যার খরচ", type: "expense", description: "ক্লাউড হোস্টিং, ডাটাবেজ ও আইটি ইনফ্রাস্ট্রাকচার", isActive: true },
  { name: "জুম ও ক্লাসরুম লাইসেন্স", type: "expense", description: "ভার্চুয়াল ওয়ান টু ওয়ান লাইভ ক্লাসরুম সাবস্ক্রিপশন", isActive: true },
  { name: "প্রশাসনিক ও স্টেশনারি খরচ", type: "expense", description: "অফিসিয়াল নথিপত্র, প্রিন্টিং ও প্রশাসনিক ব্যয়", isActive: true },
  { name: "জরুরি ত্রাণ ও সদকা বিতরণ", type: "expense", description: "অসহায় ও এতিম শিক্ষার্থীদের সহায়তা প্রদান", isActive: true },
  { name: "বিবিধ প্রাতিষ্ঠানিক ব্যয়", type: "expense", description: "অন্যান্য প্রাত্যহিক কার্যনির্বাহী খরচ", isActive: true },
];

export async function initFinanceCategories() {
  try {
    const col = getFinanceCategoriesCollection();
    const count = await col.countDocuments();
    if (count === 0) {
      const docs = DEFAULT_FINANCE_CATEGORIES.map((cat) => ({
        ...cat,
        createdAt: new Date(),
        updatedAt: new Date(),
      }));
      await col.insertMany(docs);
    }
  } catch (err) {
    console.error("Error initializing finance categories:", err);
  }
}

export function getTeacherAttendanceCollection() {
  return db.collection("teacher_attendance");
}

export function getTeacherLeavesCollection() {
  return db.collection("teacher_leaves");
}

let messagesTtlInitialized = false;
export async function initMessagesTTLIndex() {
  if (messagesTtlInitialized) return;
  try {
    const collection = getMessagesCollection();
    // TTL index: auto-deletes documents 604800 seconds (7 days) after createdAt
    await collection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 604800 }).catch(() => {});
    messagesTtlInitialized = true;
  } catch (err) {
    console.error("Error creating TTL index on messages:", err);
  }
}

/**
 * Generate sequential unique Teacher ID starting from "0203"
 */
export async function generateNextTeacherId() {
  const usersCollection = getUsersCollection();
  const applicationsCollection = getTeacherApplicationsCollection();

  const [usersWithTid, appsWithTid] = await Promise.all([
    usersCollection
      .find({ teacherId: { $exists: true, $ne: null } }, { projection: { teacherId: 1 } })
      .toArray()
      .catch(() => []),
    applicationsCollection
      .find({ teacherId: { $exists: true, $ne: null } }, { projection: { teacherId: 1 } })
      .toArray()
      .catch(() => []),
  ]);

  let maxSequence = 2; // Baseline before 03 is 2

  const allTeacherIds = [...usersWithTid, ...appsWithTid].map((doc) =>
    String(doc.teacherId || "").trim()
  );

  for (const tid of allTeacherIds) {
    if (tid.startsWith("02")) {
      const suffix = tid.slice(2);
      const parsedNum = parseInt(suffix, 10);
      if (!isNaN(parsedNum) && parsedNum > maxSequence) {
        maxSequence = parsedNum;
      }
    }
  }

  const nextSeq = maxSequence + 1;
  const formattedSuffix = nextSeq < 10 ? `0${nextSeq}` : `${nextSeq}`;
  return `02${formattedSuffix}`;
}

/**
 * Generate sequential unique Student ID starting from "0401"
 */
export async function generateNextStudentId() {
  const usersCollection = getUsersCollection();
  const enrollmentsCollection = getCourseEnrollmentsCollection();

  const [usersWithSid, enrollmentsWithSid] = await Promise.all([
    usersCollection
      .find({ studentId: { $exists: true, $ne: null } }, { projection: { studentId: 1 } })
      .toArray()
      .catch(() => []),
    enrollmentsCollection
      .find({ studentId: { $exists: true, $ne: null } }, { projection: { studentId: 1 } })
      .toArray()
      .catch(() => []),
  ]);

  let maxSequence = 0; // Baseline before 01 is 0

  const allStudentIds = [...usersWithSid, ...enrollmentsWithSid].map((doc) =>
    String(doc.studentId || "").trim()
  );

  for (const sid of allStudentIds) {
    if (sid.startsWith("04")) {
      const suffix = sid.slice(2);
      const parsedNum = parseInt(suffix, 10);
      if (!isNaN(parsedNum) && parsedNum > maxSequence) {
        maxSequence = parsedNum;
      }
    }
  }

  const nextSeq = maxSequence + 1;
  const formattedSuffix = nextSeq < 10 ? `0${nextSeq}` : `${nextSeq}`;
  return `04${formattedSuffix}`;
}
