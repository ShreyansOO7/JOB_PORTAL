import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../utils/db.js";
import { User } from "../models/user.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";

dotenv.config();

const makeSvgLogo = (abbr, bg) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="20" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="34" font-weight="bold">${abbr}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const SAMPLE_COMPANIES = [
  {
    name: "Google",
    description: "[Sample Demo Profile] Global technology company specializing in search, cloud computing, and AI platforms.",
    website: "https://careers.google.com",
    location: "Bengaluru, Karnataka",
    logo: makeSvgLogo("G", "#4285F4"),
  },
  {
    name: "Microsoft",
    description: "[Sample Demo Profile] Enterprise software, cloud infrastructure (Azure), and developer tooling organization.",
    website: "https://careers.microsoft.com",
    location: "Hyderabad, Telangana",
    logo: makeSvgLogo("MS", "#00A4EF"),
  },
  {
    name: "Amazon",
    description: "[Sample Demo Profile] E-commerce, logistics, and AWS cloud services leader operating engineering centers across India.",
    website: "https://www.amazon.jobs",
    location: "Bengaluru, Karnataka",
    logo: makeSvgLogo("AZ", "#FF9900"),
  },
  {
    name: "Infosys",
    description: "[Sample Demo Profile] Next-generation digital services and enterprise IT consulting company.",
    website: "https://www.infosys.com/careers",
    location: "Pune, Maharashtra",
    logo: makeSvgLogo("IN", "#007CC3"),
  },
  {
    name: "TCS",
    description: "[Sample Demo Profile] Tata Consultancy Services — IT services, consulting, and business solutions organization.",
    website: "https://www.tcs.com/careers",
    location: "Mumbai, Maharashtra",
    logo: makeSvgLogo("TCS", "#1E3A8A"),
  },
  {
    name: "Wipro",
    description: "[Sample Demo Profile] Global information technology, consulting, and cloud transformation enterprise.",
    website: "https://careers.wipro.com",
    location: "Bengaluru, Karnataka",
    logo: makeSvgLogo("W", "#6B3AC2"),
  },
  {
    name: "Accenture",
    description: "[Sample Demo Profile] Technology consulting, digital engineering, and managed cloud services firm.",
    website: "https://www.accenture.com/in-en/careers",
    location: "Gurugram, Haryana",
    logo: makeSvgLogo("AC", "#A100FF"),
  },
  {
    name: "IBM",
    description: "[Sample Demo Profile] Hybrid cloud, enterprise AI, and software systems engineering leader.",
    website: "https://www.ibm.com/careers",
    location: "Noida, Uttar Pradesh",
    logo: makeSvgLogo("IBM", "#054ADA"),
  },
  {
    name: "Adobe",
    description: "[Sample Demo Profile] Digital media, creative cloud, and enterprise customer experience software provider.",
    website: "https://careers.adobe.com",
    location: "Noida, Uttar Pradesh",
    logo: makeSvgLogo("Ad", "#FA0F00"),
  },
  {
    name: "Flipkart",
    description: "[Sample Demo Profile] Leading Indian e-commerce marketplace powered by high-scale distributed systems.",
    website: "https://www.flipkartcareers.com",
    location: "Bengaluru, Karnataka",
    logo: makeSvgLogo("FK", "#2874F0"),
  },
];

const SAMPLE_JOBS = [
  {
    companyName: "Google",
    title: "Junior Software Engineer",
    description: "[Sample Vacancy] Work with distributed backend and frontend teams to build reliable web services, write clean unit tests, and participate in code reviews.",
    location: "Bengaluru",
    salary: "18",
    position: 4,
    requirements: ["Data Structures", "Algorithms", "JavaScript", "Python", "Git"],
    experienceLevel: 1,
    jobType: "Full-Time",
  },
  {
    companyName: "Infosys",
    title: "Java Developer",
    description: "[Sample Vacancy] Design and maintain enterprise Spring Boot microservices, RESTful APIs, and relational/NoSQL database integrations for banking clients.",
    location: "Pune",
    salary: "6.5",
    position: 6,
    requirements: ["Java", "Spring Boot", "REST API", "SQL", "Microservices"],
    experienceLevel: 2,
    jobType: "Full-Time",
  },
  {
    companyName: "Flipkart",
    title: "MERN Stack Developer",
    description: "[Sample Vacancy] Build high-throughput seller and catalog dashboards using MongoDB, Express.js, React 18, Redux Toolkit, and Node.js.",
    location: "Bengaluru",
    salary: "14",
    position: 3,
    requirements: ["MongoDB", "Express.js", "React.js", "Node.js", "Redux Toolkit"],
    experienceLevel: 2,
    jobType: "Full-Time",
  },
  {
    companyName: "Adobe",
    title: "Frontend Developer",
    description: "[Sample Vacancy] Craft accessible, pixel-accurate creative web interfaces using React, TypeScript/JavaScript, Tailwind CSS, and modern state management.",
    location: "Noida",
    salary: "16",
    position: 2,
    requirements: ["React.js", "Tailwind CSS", "JavaScript", "HTML5", "Accessibility"],
    experienceLevel: 2,
    jobType: "Full-Time",
  },
  {
    companyName: "Amazon",
    title: "Backend Developer",
    description: "[Sample Vacancy] Architect low-latency Node.js and Java APIs supporting fulfillment workflows, caching layers, and event-driven queues.",
    location: "Hyderabad",
    salary: "20",
    position: 3,
    requirements: ["Node.js", "Express.js", "Distributed Systems", "MongoDB", "AWS"],
    experienceLevel: 3,
    jobType: "Full-Time",
  },
  {
    companyName: "Microsoft",
    title: "Full Stack Developer",
    description: "[Sample Vacancy] Develop end-to-end cloud productivity portals spanning React SPAs, RESTful Node/Express services, and automated CI/CD checks.",
    location: "Hyderabad",
    salary: "22",
    position: 2,
    requirements: ["React.js", "Node.js", "REST API", "TypeScript", "Azure"],
    experienceLevel: 3,
    jobType: "Full-Time",
  },
  {
    companyName: "Accenture",
    title: "Data Analyst",
    description: "[Sample Vacancy] Analyze recruitment and operational KPIs, build SQL/Python ETL pipelines, and deliver executive dashboards.",
    location: "Gurugram",
    salary: "7.5",
    position: 5,
    requirements: ["Python", "SQL", "Power BI", "Pandas", "Data Visualization"],
    experienceLevel: 1,
    jobType: "Full-Time",
  },
  {
    companyName: "IBM",
    title: "Python Developer",
    description: "[Sample Vacancy] Build FastAPI/Flask microservices, automation scripts, and AI model inference wrappers for hybrid cloud workloads.",
    location: "Noida",
    salary: "10",
    position: 4,
    requirements: ["Python", "FastAPI", "REST API", "Docker", "MongoDB"],
    experienceLevel: 2,
    jobType: "Full-Time",
  },
  {
    companyName: "TCS",
    title: "Software Testing Engineer",
    description: "[Sample Vacancy] Design automated end-to-end test suites using Playwright/Selenium and API regression checks using Postman and Jest.",
    location: "Mumbai",
    salary: "5.5",
    position: 8,
    requirements: ["Playwright", "Selenium", "API Testing", "JavaScript", "QA"],
    experienceLevel: 1,
    jobType: "Full-Time",
  },
  {
    companyName: "Wipro",
    title: "Cloud Engineer",
    description: "[Sample Vacancy] Provision and monitor containerized MERN workloads across AWS/Azure, CI/CD pipelines, and security policies.",
    location: "Delhi",
    salary: "11",
    position: 3,
    requirements: ["AWS", "Docker", "Kubernetes", "Linux", "CI/CD"],
    experienceLevel: 3,
    jobType: "Full-Time",
  },
  {
    companyName: "Flipkart",
    title: "Frontend Developer Intern",
    description: "[Sample Vacancy] 6-month MCA/B.Tech internship building responsive React UI components, search filters, and performance optimizations.",
    location: "Remote",
    salary: "4.5",
    position: 5,
    requirements: ["React.js", "Tailwind CSS", "Git", "REST API"],
    experienceLevel: 0,
    jobType: "Internship",
  },
];

async function seed() {
  try {
    await connectDB();

    const hashedPassword = await bcrypt.hash("Demo@1234", 10);

    // 1. Upsert Demo Recruiter
    let recruiter = await User.findOne({ email: "recruiter.demo@jobhunt.local" });
    if (!recruiter) {
      recruiter = await User.create({
        fullname: "Demo Recruiter (Sample)",
        email: "recruiter.demo@jobhunt.local",
        phoneNumber: "9000000001",
        password: hashedPassword,
        role: "Recruiter",
        isVerified: true,
        termsAcceptedAt: new Date(),
        profile: {
          bio: "Sample Recruiter account for testing company & job management.",
        },
      });
      console.log("Created demo recruiter: recruiter.demo@jobhunt.local");
    } else {
      console.log("Demo recruiter already exists.");
    }

    // 2. Upsert Demo Student
    let student = await User.findOne({ email: "student.demo@jobhunt.local" });
    if (!student) {
      student = await User.create({
        fullname: "Demo Student (Sample)",
        email: "student.demo@jobhunt.local",
        phoneNumber: "9000000002",
        password: hashedPassword,
        role: "Student",
        isVerified: true,
        termsAcceptedAt: new Date(),
        profile: {
          bio: "MCA Final Year Student | MERN Stack Developer",
          skills: ["React.js", "Node.js", "Express.js", "MongoDB", "Tailwind CSS"],
          resume: "https://example.com/sample-student-resume.pdf",
          resumeOriginalName: "Sample_MCA_Resume.pdf",
        },
      });
      console.log("Created demo student: student.demo@jobhunt.local");
    } else {
      console.log("Demo student already exists.");
    }

    // 3. Upsert 10 Sample Companies (idempotent by name)
    const companyMap = new Map();
    let companiesAdded = 0;
    for (const c of SAMPLE_COMPANIES) {
      let existing = await Company.findOne({
        name: { $regex: `^${c.name}$`, $options: "i" },
      });
      if (!existing) {
        existing = await Company.create({
          ...c,
          userId: recruiter._id,
        });
        companiesAdded++;
      } else if (!existing.logo || existing.logo.includes("clearbit.com")) {
        existing.logo = c.logo;
        await existing.save();
      }
      companyMap.set(c.name, existing);
    }
    console.log(`Companies processed: ${SAMPLE_COMPANIES.length} total, ${companiesAdded} newly inserted.`);

    // 4. Upsert Sample Jobs (idempotent by title + company)
    let jobsAdded = 0;
    for (const j of SAMPLE_JOBS) {
      const company = companyMap.get(j.companyName);
      if (!company) continue;
      const existingJob = await Job.findOne({
        title: j.title,
        company: company._id,
      });
      if (!existingJob) {
        await Job.create({
          title: j.title,
          description: j.description,
          location: j.location,
          salary: j.salary,
          position: j.position,
          requirements: j.requirements,
          experienceLevel: j.experienceLevel,
          jobType: j.jobType,
          company: company._id,
          created_by: recruiter._id,
        });
        jobsAdded++;
      }
    }
    console.log(`Jobs processed: ${SAMPLE_JOBS.length} sample definitions, ${jobsAdded} newly inserted.`);

    const totalCompanies = await Company.countDocuments();
    const totalJobs = await Job.countDocuments();
    console.log(`Database totals -> Companies: ${totalCompanies}, Jobs: ${totalJobs}`);
  } catch (error) {
    console.error("Seed error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
