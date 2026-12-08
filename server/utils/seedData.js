const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Cycle = require("../models/Cycle");
const GoalTemplate = require("../models/GoalTemplate");
const Goal = require("../models/Goal");

const seedData = async () => {
  try {
    // 1. Ensure Goal Cycles exist and at least Goal Setting is open initially
    const cycleNames = ["Goal Setting", "Q1", "Q2", "Q3", "Q4"];
    const existingCycles = await Cycle.find();

    if (existingCycles.length === 0) {
      await Cycle.insertMany(
        cycleNames.map((cycleName) => ({
          cycleName,
          isOpen: cycleName === "Goal Setting",
        }))
      );
    } else {
      for (const cycleName of cycleNames) {
        if (!existingCycles.some((c) => c.cycleName === cycleName)) {
          await Cycle.create({ cycleName, isOpen: false });
        }
      }
      const anyOpen = existingCycles.some((c) => c.isOpen);
      if (!anyOpen) {
        await Cycle.findOneAndUpdate(
          { cycleName: "Goal Setting" },
          { isOpen: true }
        );
      }
    }

    // 2. Seed Default RBAC Users if User collection is empty
    const userCount = await User.countDocuments();
    let adminUser, managerUser, employeeUser, secondEmployee;

    if (userCount === 0) {
      const adminPassword = await bcrypt.hash("Admin@123", 10);
      const managerPassword = await bcrypt.hash("Manager@123", 10);
      const employeePassword = await bcrypt.hash("Employee@123", 10);

      adminUser = await User.create({
        name: "Arjun Mehta",
        email: "admin@goalsync.com",
        password: adminPassword,
        role: "Admin",
        department: "Operations",
      });

      managerUser = await User.create({
        name: "Neha Sharma",
        email: "manager@goalsync.com",
        password: managerPassword,
        role: "Manager",
        department: "Engineering",
      });

      employeeUser = await User.create({
        name: "Sanika Hadavale",
        email: "employee@goalsync.com",
        password: employeePassword,
        role: "Employee",
        department: "Engineering",
        managerId: managerUser._id,
      });

      secondEmployee = await User.create({
        name: "Rohan Verma",
        email: "rohan@goalsync.com",
        password: employeePassword,
        role: "Employee",
        department: "Product",
        managerId: managerUser._id,
      });

      console.log("Seeded default RBAC accounts (Admin, Manager, Employee).");
    }

    // 3. Seed Goal Templates if empty
    const templateCount = await GoalTemplate.countDocuments();
    if (templateCount === 0) {
      await GoalTemplate.insertMany([
        {
          title: "Improve API P95 Latency by 25%",
          description:
            "Profile database queries, add strategic indexes, and implement caching on high-traffic endpoints.",
          thrustArea: "Platform Performance",
          uomType: "Max",
          target: 25,
          weightage: 25,
          priority: "High",
        },
        {
          title: "Achieve 90% Automated Test Coverage",
          description:
            "Write unit and integration test suites for all core authentication, RBAC, and goal workflow services.",
          thrustArea: "Engineering Quality",
          uomType: "Min",
          target: 90,
          weightage: 20,
          priority: "High",
        },
        {
          title: "Zero Critical Security Vulnerabilities",
          description:
            "Resolve all critical and high-severity dependency and OWASP findings before quarterly release.",
          thrustArea: "Security & Compliance",
          uomType: "Zero",
          target: 0,
          weightage: 20,
          priority: "Medium",
        },
        {
          title: "Deliver Customer Onboarding Portal V2",
          description:
            "Ship redesigned onboarding checklist and self-service analytics within the scheduled quarterly milestone.",
          thrustArea: "Product Delivery",
          uomType: "Timeline",
          target: 100,
          weightage: 35,
          priority: "Medium",
        },
      ]);
      console.log("Seeded default Goal Templates.");
    }

    // 4. Seed Sample Goals if empty and seeded employees exist
    const goalCount = await Goal.countDocuments();
    if (goalCount === 0 && employeeUser && secondEmployee && managerUser) {
      const nextMonth = new Date();
      nextMonth.setDate(nextMonth.getDate() + 45);
      const quarterEnd = new Date();
      quarterEnd.setDate(quarterEnd.getDate() + 75);

      await Goal.insertMany([
        {
          employeeIds: [employeeUser._id],
          createdBy: employeeUser._id,
          thrustArea: "Engineering Quality",
          goalTitle: "Achieve 90% Automated Test Coverage",
          description:
            "Build comprehensive unit and API integration tests across authentication and goal tracking endpoints.",
          uomType: "Min",
          target: "90",
          achievement: "68",
          weightage: 30,
          status: "On Track",
          quarter: "Q1",
          dueDate: nextMonth,
          priority: "High",
          submitted: true,
          submittedAt: new Date(),
          approved: true,
          approvedAt: new Date(),
          approvedBy: managerUser._id,
          locked: true,
          managerComment: "Great start on integration coverage. Keep momentum for Q1.",
          checkIns: [
            {
              quarter: "Q1",
              progress: 75,
              comment: "Auth and RBAC suites complete; working on report CSV tests.",
            },
          ],
        },
        {
          employeeIds: [employeeUser._id],
          createdBy: employeeUser._id,
          thrustArea: "Platform Performance",
          goalTitle: "Reduce Dashboard Load Time Under 1.2s",
          description:
            "Optimize client bundle splitting and API payload pagination for faster dashboard rendering.",
          uomType: "Max",
          target: "100",
          achievement: "45",
          weightage: 25,
          status: "On Track",
          quarter: "Q2",
          dueDate: quarterEnd,
          priority: "Medium",
          submitted: true,
          submittedAt: new Date(),
          approved: false,
          locked: false,
        },
        {
          employeeIds: [secondEmployee._id],
          createdBy: managerUser._id,
          thrustArea: "Product Delivery",
          goalTitle: "Launch Self-Serve Analytics Module",
          description:
            "Design and deliver interactive departmental analytics charts with CSV export support.",
          uomType: "Timeline",
          target: "100",
          achievement: "100",
          weightage: 40,
          status: "Completed",
          quarter: "Q1",
          dueDate: nextMonth,
          priority: "High",
          submitted: true,
          submittedAt: new Date(),
          approved: true,
          approvedAt: new Date(),
          approvedBy: managerUser._id,
          locked: true,
          managerComment: "Delivered ahead of schedule with strong adoption.",
          checkIns: [
            {
              quarter: "Q1",
              progress: 100,
              comment: "Shipped to production and verified with stakeholders.",
            },
          ],
        },
      ]);
      console.log("Seeded initial sample Goals.");
    }
  } catch (error) {
    console.error("Seed error:", error.message);
  }
};

module.exports = seedData;
