require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Request = require("../models/Request");
const Review = require("../models/Review");

const FIRST_NAMES = [
  "Aarav", "Aditi", "Aditya", "Akash", "Ananya", "Anirudh", "Anjali", "Arjun",
  "Aryan", "Ayush", "Bhavna", "Chaitanya", "Deepak", "Devika", "Dhruv", "Divya",
  "Gaurav", "Harsh", "Harshita", "Ishaan", "Ishita", "Jatin", "Kajal", "Karan",
  "Kartik", "Kavya", "Khushi", "Kriti", "Kunal", "Lakshmi", "Madhav", "Manish",
  "Meera", "Mihir", "Nandini", "Neha", "Nikhil", "Nisha", "Ojas", "Pallavi",
  "Parth", "Pooja", "Pranav", "Prerna", "Priya", "Rahul", "Rajat", "Rashi",
  "Rhea", "Rishabh", "Rohan", "Roshni", "Sagar", "Sahil", "Sakshi", "Samarth",
  "Sanya", "Sarthak", "Shreya", "Shubham", "Siddharth", "Simran", "Sneha", "Suhani",
  "Sumit", "Tanvi", "Tarun", "Tushar", "Uday", "Vaibhav", "Varun", "Vedant",
  "Vidya", "Vikram", "Vivek", "Yash", "Yashika", "Zoya", "Abhinav", "Aishwarya",
  "Akanksha", "Alok", "Amrit", "Ankita", "Apoorva", "Arpit", "Ashwin", "Avni",
  "Chirag", "Darshan", "Esha", "Farhan", "Garima", "Gautam", "Himanshu", "Indira",
  "Kabir", "Komal", "Mayank", "Muskan",
];

const LAST_NAMES = [
  "Sharma", "Verma", "Patel", "Gupta", "Nair", "Kulkarni", "Reddy", "Iyer",
  "Banerjee", "Deshmukh", "Joshi", "Mehta", "Agarwal", "Singh", "Chauhan", "Malhotra",
  "Kapoor", "Bhatt", "Rao", "Pillai", "Menon", "Mishra", "Tiwari", "Pandey",
  "Srivastava", "Chatterjee", "Mukherjee", "Das", "Bose", "Sen", "Goyal", "Bansal",
  "Jain", "Saxena", "Rastogi", "Khanna", "Chopra", "Bhatia", "Sethi", "Arora",
  "Thakur", "Yadav", "Kaur", "Gill", "Sandhu", "Dhillon", "Naidu", "Varma",
  "Kamble", "Pawar",
];

const SKILL_POOL = [
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "SQL",
  "Python",
  "JavaScript",
  "TypeScript",
  "Tailwind CSS",
  "Java",
  "C++",
  "Data Structures",
  "UI/UX Design",
  "Figma",
  "Docker",
  "Git & GitHub",
  "Machine Learning",
  "Excel",
  "Public Speaking",
  "Next.js",
];

const BIOS = [
  "CS undergrad who loves building web apps and learning system design.",
  "Final-year engineering student open to weekend peer-learning sessions.",
  "Full-stack enthusiast looking to trade frontend tips for backend and databases.",
  "Design-minded developer exploring APIs, cloud tooling, and clean UI.",
  "Data analytics learner happy to help peers with Python and SQL basics.",
  "Backend learner focused on REST APIs, testing, and clean architecture.",
  "Competitive programmer sharing DSA problem-solving strategies.",
  "Product-focused student learning modern JavaScript and responsive design.",
];

const REVIEW_COMMENTS = [
  "Super clear explanations and very patient during our practice session!",
  "Great structured exchange—helped me debug my project in one sitting.",
  "Well prepared with practical examples. Would definitely swap skills again.",
  "Friendly, punctual, and explained core concepts step by step.",
  "Very helpful session! Learned a lot in a short amount of time.",
];

const pickSkills = (startIdx, count, offset = 0) => {
  const picked = [];
  for (let i = 0; i < count; i += 1) {
    const skill = SKILL_POOL[(startIdx + offset + i * 3) % SKILL_POOL.length];
    if (!picked.includes(skill)) picked.push(skill);
  }
  return picked;
};

const seedDemoData = async () => {
  await connectDB();

  const passwordHash = await bcrypt.hash("Demo@123", 10);
  const seededUsers = [];

  for (let i = 0; i < 100; i += 1) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 7 + Math.floor(i / 10)) % LAST_NAMES.length];
    const name = `${first} ${last}`;
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@demo.skillswap.in`;

    const teachSkills = pickSkills(i, 3, 0);
    const learnSkills = pickSkills(i + 5, 3, 1).filter(
      (s) => !teachSkills.includes(s)
    );
    if (learnSkills.length === 0) {
      learnSkills.push(SKILL_POOL[(i + 11) % SKILL_POOL.length]);
    }

    const user = await User.findOneAndUpdate(
      { email },
      {
        $setOnInsert: {
          name,
          email,
          passwordHash,
          bio: BIOS[i % BIOS.length],
          teachSkills,
          learnSkills,
        },
      },
      { upsert: true, new: true }
    );

    seededUsers.push(user);
  }

  let createdRequests = 0;
  let createdReviews = 0;

  // Seed 24 realistic exchanges across the first 48 demo users
  for (let i = 0; i < 24; i += 1) {
    const fromUser = seededUsers[i * 2];
    const toUser = seededUsers[i * 2 + 1];
    const offeredSkill = fromUser.teachSkills[0];
    const wantedSkill = toUser.teachSkills[0];

    const existing = await Request.findOne({
      fromUser: fromUser._id,
      toUser: toUser._id,
      offeredSkill,
      wantedSkill,
    });

    if (existing) continue;

    const statusCycle = ["completed", "completed", "accepted", "pending", "rejected"];
    const status = statusCycle[i % statusCycle.length];

    const reqDoc = await Request.create({
      fromUser: fromUser._id,
      toUser: toUser._id,
      offeredSkill,
      wantedSkill,
      message: `Hi ${toUser.name.split(" ")[0]}, I'd love to teach ${offeredSkill} in exchange for ${wantedSkill}!`,
      status,
      completionProposedBy: status === "completed" ? fromUser._id : null,
      completionConfirmedBy: status === "completed" ? toUser._id : null,
    });
    createdRequests += 1;

    if (status === "completed") {
      await Review.create({
        request: reqDoc._id,
        reviewer: fromUser._id,
        reviewee: toUser._id,
        rating: i % 3 === 0 ? 5 : 4,
        comment: REVIEW_COMMENTS[i % REVIEW_COMMENTS.length],
      });
      await Review.create({
        request: reqDoc._id,
        reviewer: toUser._id,
        reviewee: fromUser._id,
        rating: 5,
        comment: REVIEW_COMMENTS[(i + 2) % REVIEW_COMMENTS.length],
      });
      createdReviews += 2;
    }
  }

  const totalUsers = await User.countDocuments();
  console.log(
    `Seed complete: ${seededUsers.length} demo users processed (total users in DB: ${totalUsers}), ${createdRequests} new requests, ${createdReviews} new reviews.`
  );
  console.log("Demo login password for all @demo.skillswap.in accounts: Demo@123");

  await mongoose.disconnect();
};

seedDemoData().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
