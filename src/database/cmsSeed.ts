import crypto from 'crypto';
import { hashPassword } from './auth';
import { ensureFullCmsSchema } from './cmsSchema';
import type {
  AppearanceSettings,
  ContactSettings,
  CvConfig
} from './cmsTypes';
import { getPool } from './neonClient';

let seedPromise: Promise<void> | null = null;

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  primaryColor: '#064e3b',
  accentColor: '#10b981',
  fontFamily: 'Inter',
  glassBlurPx: 16,
  animationsEnabled: true,
  showImpactStrip: true,
  showPillars: true,
  showQuotes: true,
  showMilestoneCard: true,
  footerCopyright:
    '© 2026 Honore Tuyishime. All rights reserved. | Transforming Education & Lives in Rwanda'
};

export const DEFAULT_CV_CONFIG: CvConfig = {
  cvTitle: 'TUYISHIME HONORE',
  headline: 'ICT Educator | IT Manager | Full-Stack Developer | Theology & Christian Ministry',
  statement: 'Empowering Education Through Technology, Innovation, and Christ-Centered Service.',
  summaryHtml:
    'Educator, IT manager, full-stack web developer, and committed Christian integrating technology, STEM education, and biblical ministry to serve learners and communities. Currently serving as ICT Teacher & IT Manager at Excel International Academy (October 2026 – Present) after teaching Science, Elementary Technology (SET), and Mathematics at Rukara Model School (September 2024 – October 2026) and facilitating teacher digital literacy with PISQUARE/Edify. Pursuing a Bachelor of Education in Computer Science and Physics (CSP) at Kigali Independent University (ULK), building full-stack educational web platforms, and actively growing in theology, biblical knowledge, preaching, evangelism, and Christian service through theological education at Promise Bible Centre (PBC) and Africa Multination for Christ College (AMCC).',
  photoUrl: 'assets/images/profile.jpg',
  photoShape: 'rounded',
  photoPosition: '50% 20%',
  photoZoom: 1,
  selectedProjectIds: [],
  confirmPisquareDates: false,
  showReferencesPublic: false,
  showReferenceContactsPublic: false,
  includeReferencesInPdf: false,
  showSensitivePersonalPublic: true,
  showSkillLevels: false,
  personalInfo: {
    fullName: 'TUYISHIME Honore',
    dateOfBirth: '28 February 2002',
    gender: 'Male',
    nationality: 'Rwandan',
    maritalStatus: 'Single',
    fatherName: 'KWITONDA Gaspard',
    motherName: 'MUKANKUNDIYE Philomene',
    phone: '+250 791 684 429',
    email: 'tuyishimehonore63@gmail.com',
    residence: 'Eastern Province, Nyagatare District, Matimba Sector, Kagitumba Cell, Rwanda'
  },
  hobbies: [
    'Reading books',
    'Playing football',
    'Listening to spiritual songs',
    'Praying',
    'Preaching and evangelism',
    'AI training and continuous learning'
  ],
  declarationText: 'I, Tuyishime Honore, declare that the information I provided is true and accurate.',
  pdfTemplate: 'executive',
  pdfFilename: 'Honore_Tuyishime_Professional_CV.pdf',
  isPublished: true,
  sections: [
    { id: 'profile', label: 'Profile', visible: true },
    { id: 'personal', label: 'Personal Information', visible: true },
    { id: 'summary', label: 'Professional Summary', visible: true },
    { id: 'experience', label: 'Experience', visible: true },
    { id: 'education', label: 'Education', visible: true },
    { id: 'skills', label: 'Technical Skills', visible: true },
    { id: 'certifications', label: 'Certifications', visible: true },
    { id: 'languages', label: 'Languages', visible: true },
    { id: 'hobbies', label: 'Hobbies & Interests', visible: true },
    { id: 'projects', label: 'Projects', visible: true },
    { id: 'references', label: 'References', visible: false }
  ],
  updatedAt: new Date().toISOString()
};

export const DEFAULT_CONTACT_SETTINGS: ContactSettings = {
  destinationEmail: process.env.CONTACT_EMAIL || 'tuyishimehonore63@gmail.com',
  availabilityText:
    'Open to professional collaboration, educational technology projects, digital innovation, ICT training and meaningful partnerships.',
  heroTitle: "Let's Connect & Create Something Meaningful.",
  heroSubtitle:
    'Have a project in mind, an opportunity to discuss, or an idea that could make a difference? I would love to hear from you. Let\'s connect, collaborate and explore possibilities together.',
  introText:
    'Direct communication channel for schools, recruiters, technology partners, and ministries.',
  organizationName: 'Excel International Academy',
  roleTitle: 'ICT Teacher & IT Manager',
  locationText: 'Rwanda',
  showContactForm: true,
  emailNotificationsEnabled: true,
  sendConfirmationEmail: true
};

export async function seedInitialCmsData(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    await ensureFullCmsSchema();
    const db = getPool();

    // 1. Seed default Admin User (only if admin_users table is empty)
    const adminCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM admin_users'
    );
    if ((adminCount.rows[0]?.count ?? 0) === 0) {
      const email = process.env.ADMIN_EMAIL || 'tuyishimehonore63@gmail.com';
      const username = process.env.ADMIN_USERNAME || email;
      const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(16).toString('base64url');
      await db.query(
        `INSERT INTO admin_users (username, email, password_hash, role)
         VALUES ($1, $2, $3, 'super_admin')
         ON CONFLICT (username) DO NOTHING`,
        [username, email, hashPassword(password)]
      );
    }

    // 2. Seed Site Profile (id = 1)
    const profileCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM site_profile'
    );
    if ((profileCount.rows[0]?.count ?? 0) === 0) {
      await db.query(
        `INSERT INTO site_profile (
          id, full_name, headline, subtitle, intro, bio_paragraphs,
          current_title, current_organization, current_period,
          email, phone, location, github_url, linkedin_url, twitter_url,
          youtube_ict_url, youtube_ministry_url, whatsapp_channel_url,
          profile_image_url, hero_image_url, cv_file_url, footer_about
        ) VALUES (
          1,
          $1, $2, $3, $4, $5::jsonb,
          $6, $7, $8,
          $9, $10, $11, $12, $13, $14,
          $15, $16, $17,
          $18, $19, $20, $21
        ) ON CONFLICT (id) DO NOTHING`,
        [
          'Honore Tuyishime',
          'Empowering Education Through Technology, Innovation, and Christ-Centered Service.',
          'ICT Educator & IT Manager | Full-Stack Developer | STEM & Theology',
          'I am Honore Tuyishime, an ICT educator, IT manager, full-stack web developer, and committed Christian integrating technology, mathematics and science education, theology, and Christian ministry to serve learners and communities.',
          JSON.stringify([
            'I am a multidisciplinary educator, IT manager, full-stack web developer, and committed Christian whose personal and professional purpose unites educational technology, mathematics and science instruction, theology, and biblical service.',
            'I currently serve as ICT Teacher & IT Manager at Excel International Academy (EIA) since October 2026, teaching ICT, administering school IT infrastructure, and driving digital innovation and classroom technology integration.',
            'Previously, I taught Science, Elementary Technology (SET), and Mathematics at Rukara Model School of Sciences and Mathematics (September 2024 – October 2026) and trained teachers in digital literacy with PISQUARE/Edify, while designing and building full-stack school and educator web platforms.',
            'Alongside pursuing a Bachelor of Education in Computer Science and Physics (CSP) at Kigali Independent University (ULK), I am dedicated to Christian education, theology, biblical knowledge, preaching, evangelism, and spiritual service through Promise Bible Centre (PBC) and Africa Multination for Christ College (AMCC), seeking to honor God in both classroom leadership and Gospel ministry.'
          ]),
          'ICT Teacher & IT Manager',
          'Excel International Academy (EIA)',
          'October 2026 – Present',
          'tuyishimehonore63@gmail.com',
          '+250 791 684 429',
          'Nyagatare, Eastern Province, Rwanda',
          'https://github.com/honore63',
          'https://www.linkedin.com/in/tuyishime-honore-212bb62a5',
          'https://x.com/THonore78575',
          'https://www.youtube.com/@TuyishimeHonore-qt9hd',
          'https://www.youtube.com/@tuyishimehonore9611',
          'https://whatsapp.com/channel/0029Vb8NbJZ3AzNOPKJiLX3O',
          'assets/images/profile.jpg',
          'assets/images/backgrounds/bg-home.jpg',
          '../docs/Certicifacates/Honore curriculum vitae ORG.pdf',
          'Honore Tuyishime is an ICT Teacher & IT Manager, full-stack developer, STEM educator, ICT trainer, student of Computer Science & Physics Education and Theology, and servant of God dedicated to transforming education through technology, empowering communities, and fulfilling Acts 1:8 and Matthew 28:19.'
        ]
      );
    }

    // 3. Seed Experiences (including Excel International Academy current & Rukara Model School ended Oct 2026)
    const expCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM experiences'
    );
    if ((expCount.rows[0]?.count ?? 0) === 0) {
      const experiences = [
        {
          organization: 'Excel International Academy (EIA)',
          job_title: 'ICT Teacher & IT Manager',
          start_date: 'October 2026',
          end_date: 'Present',
          is_current: true,
          location: 'Rwanda',
          summary:
            'Leading school-wide ICT instruction, IT infrastructure administration, systems reliability, and educational technology transformation.',
          responsibilities: [
            'Teaching Information and Communication Technology (ICT) with practical, 21st-century project-based instruction.',
            "Managing and maintaining the school's IT infrastructure, networks, and computer lab systems.",
            'Supporting teachers and administrative staff in daily technology integration and instructional design.',
            'Managing ICT equipment, software systems, and institutional digital learning resources.',
            'Driving school digital transformation initiatives and modern workflow automation.',
            'Providing timely technical support, hardware/software troubleshooting, and preventative maintenance.',
            'Promoting innovative, AI-literate, and technology-enhanced teaching and learning across classrooms.',
            'Supporting the development and implementation of custom digital school solutions.'
          ],
          achievements: [
            'Established reliable ICT management workflows and staff digital support standards.',
            'Championed hands-on ICT curriculum delivery and campus-wide digital innovation.'
          ],
          accent_color: '#10b981',
          sort_order: 1
        },
        {
          organization: 'PISQUARE (Partnership in ICT, facilitated by Edify)',
          job_title: 'Senior ICT Trainer & Facilitator',
          start_date: 'November 2023',
          end_date: 'Present',
          is_current: true,
          location: 'Rwanda',
          summary:
            'Capacity-building facilitator empowering primary and secondary educators across partner schools to integrate ICT into pedagogy.',
          responsibilities: [
            'Training 100+ primary school teachers in digital literacy, online pedagogy, and classroom ICT integration.',
            'Leading ICT implementation across partner schools with Edify support.',
            'Facilitating Continuous Professional Development (CPD) in modern educational technology tools.'
          ],
          achievements: [
            'Trained 100+ teachers in practical digital skills and technology-enhanced teaching.'
          ],
          accent_color: '#f97316',
          sort_order: 2
        },
        {
          organization: 'Rukara Model School of Sciences and Mathematics',
          job_title: 'STEM Educator & Pedagogical Lead',
          start_date: 'September 2024',
          end_date: 'October 2026',
          is_current: false,
          location: 'Eastern Province, Rwanda',
          summary:
            'Delivered high-impact STEM instruction, managed the Digital Science Lab, led school CPD sessions, and engineered the RMS Marks Information System (RMS MIS).',
          responsibilities: [
            'Orchestrated 5Es Model STEM lesson delivery for 200+ science and mathematics students.',
            "Managed the school's Digital Science Lab, ICT equipment, and classroom technology infrastructure.",
            'Implemented Blended Learning initiatives via Google Classroom and interactive EdTech tools.',
            'Facilitated Continuous Professional Development (CPD) helping fellow teachers adopt ICT in instruction.',
            'Built and deployed RMS Marks Information System (RMS MIS) for assessments and report cards.'
          ],
          achievements: [
            'Built the RMS Marks Information System (RMS MIS) featuring Examination Centre, Digital Library, and automated report card analytics.',
            'Strengthened school-wide STEM digital literacy and blended learning practices.'
          ],
          accent_color: '#0ea5e9',
          sort_order: 3
        },
        {
          organization: 'GS Gacurabwenge (PTRP Residency Pilot)',
          job_title: 'Resident Teacher',
          start_date: '2023',
          end_date: '2024',
          is_current: false,
          location: 'Rwanda',
          summary:
            'Completed one-year intensive Primary Teaching Residency Program (PTRP) pilot focusing on learner-centered pedagogy and technology.',
          responsibilities: [
            'Delivered curriculum for Mathematics, Science & Technology, Languages, Sports, and Social Studies.',
            'Implemented 5Es instructional strategies and formative digital assessment in the classroom.'
          ],
          achievements: [
            'Graduated from the national PTRP Residency Pilot facilitated by FSU, Bridge2Rwanda, IEE, MINEDUC & REB.'
          ],
          accent_color: '#6366f1',
          sort_order: 4
        },
        {
          organization: 'GS Kagitumba',
          job_title: 'Teaching Intern',
          start_date: 'October 2022',
          end_date: 'December 2022',
          is_current: false,
          location: 'Nyagatare, Rwanda',
          summary:
            'Foundational classroom internship focused on STEM instruction, lesson preparation, and student assessment.',
          responsibilities: [
            'Supported classroom teaching and STEM assessment delivery.',
            'Assisted with lesson plan design, instructional aids, and classroom management.'
          ],
          achievements: [
            'Completed TTC practicum internship with strong pedagogical evaluations.'
          ],
          accent_color: '#64748b',
          sort_order: 5
        }
      ];

      for (const exp of experiences) {
        await db.query(
          `INSERT INTO experiences (
            organization, job_title, start_date, end_date, is_current, location,
            summary, responsibilities, achievements, accent_color, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11)`,
          [
            exp.organization,
            exp.job_title,
            exp.start_date,
            exp.end_date,
            exp.is_current,
            exp.location,
            exp.summary,
            JSON.stringify(exp.responsibilities),
            JSON.stringify(exp.achievements),
            exp.accent_color,
            exp.sort_order
          ]
        );
      }
    }

    // 4. Seed Education Items
    const eduCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM education_items'
    );
    if ((eduCount.rows[0]?.count ?? 0) === 0) {
      const eduList = [
        {
          institution: 'Kigali Independent University (ULK) – Gisenyi Campus',
          degree_title: 'Bachelor of Education in Computer Science and Physics (CSP)',
          period: '2024 – Present',
          status: 'In Progress',
          description:
            'Combining computer science, software development, hardware systems, and physics pedagogy to lead STEM & ICT innovation in Rwanda.',
          highlights: [
            'Computer Science & Software Engineering',
            'Physics Education & Laboratory Pedagogy',
            'Educational Leadership & ICT Systems'
          ],
          certificate_url: '',
          accent_color: '#10b981',
          sort_order: 1
        },
        {
          institution: 'Africa Multination for Christ College (AMCC)',
          degree_title: 'Foundational Certificate in Discipleship & Ministry',
          period: '2024 – Present',
          status: 'In Progress',
          description:
            'International theological studies covering Christian Ethics, Missiology, Doctrinal Foundations, Counseling, Leadership, and Expository Preaching.',
          highlights: [
            'Bible Synthesis & Doctrinal Foundations',
            'Laws of Leadership & Effective Preaching',
            'Pneumatology & Pastoral Counseling'
          ],
          certificate_url: '',
          accent_color: '#d97706',
          sort_order: 2
        },
        {
          institution: 'Promise Bible Centre (PBC)',
          degree_title: 'Certificate in Theology (34-Course Program – 90% Aggregate)',
          period: '2024',
          status: 'Completed',
          description:
            'Comprehensive 34-course theology program encompassing Biblical Hermeneutics, Systematic Theology, Homiletics, Greek/Hebrew intro, and Pastoral Ministry.',
          highlights: [
            '90% Aggregate Distinction',
            '34 Courses in Biblical Studies & Homiletics',
            'Graduated at Dove Hotel, Kigali'
          ],
          certificate_url: '../docs/Certicifacates/Certificate in Theology .pdf',
          accent_color: '#d97706',
          sort_order: 3
        },
        {
          institution: 'University of Rwanda – College of Education (UR-CE)',
          degree_title: 'CPD ITMS Certificate (Innovative Teaching Methodologies for Sciences)',
          period: '2024',
          status: 'Certified',
          description:
            'Continuous Professional Development in Innovative Teaching Methodologies for Sciences in collaboration with REB.',
          highlights: [
            'STEM Digital Integration',
            'Student-Centered Science Instruction'
          ],
          certificate_url: '../docs/Certicifacates/CERTIFICATE URCE _ CPD ITMS .pdf',
          accent_color: '#0284c7',
          sort_order: 4
        },
        {
          institution: 'TTC De La Salle (Byumba)',
          degree_title: 'Primary Teaching Residency Program Pilot (PTRP)',
          period: '2023 – 2024',
          status: 'Completed',
          description:
            'National residency pilot facilitated by Florida State University, Bridge2Rwanda, IEE Rwanda, Rainwater Charitable Foundation, MINEDUC, and REB.',
          highlights: [
            '5Es Instructional Model Mastery',
            'ICT Integration & English Pedagogy'
          ],
          certificate_url: '../docs/Document/PTR P Certificate .pdf',
          accent_color: '#f97316',
          sort_order: 5
        },
        {
          institution: 'TTC Matimba (Teacher Training College)',
          degree_title: 'A2 Diploma in Education – Science & Mathematics Education (SME)',
          period: '2020 – 2023',
          status: 'Completed',
          description:
            'Specialized in Science and Mathematics Education, establishing deep subject mastery and professional pedagogical practice.',
          highlights: ['Science & Mathematics Education (SME)', 'Classroom Practicum'],
          certificate_url: '../docs/Document/A2 TTC _SME_CERTIFICATE .pdf',
          accent_color: '#0ea5e9',
          sort_order: 6
        },
        {
          institution: 'GS Kagitumba',
          degree_title: 'Ordinary Level (O-Level) Secondary Certificate',
          period: '2017 – 2019',
          status: 'Completed',
          description:
            'Completed national lower-secondary curriculum with strong performance in core sciences and mathematics.',
          highlights: ['Core Sciences & Mathematics'],
          certificate_url: '',
          accent_color: '#64748b',
          sort_order: 7
        },
        {
          institution: 'GS Kagitumba',
          degree_title: 'Primary Education Certificate',
          period: '2011 – 2016',
          status: 'Completed',
          description:
            'Completed primary education building core literacy, numeracy, and early curiosity in science and technology.',
          highlights: ['Foundational Literacy & Numeracy'],
          certificate_url: '',
          accent_color: '#94a3b8',
          sort_order: 8
        }
      ];

      for (const edu of eduList) {
        await db.query(
          `INSERT INTO education_items (
            institution, degree_title, period, status, description, highlights, certificate_url, accent_color, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)`,
          [
            edu.institution,
            edu.degree_title,
            edu.period,
            edu.status,
            edu.description,
            JSON.stringify(edu.highlights),
            edu.certificate_url,
            edu.accent_color,
            edu.sort_order
          ]
        );
      }
    }

    // 5. Seed Skills
    const skillCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM skills'
    );
    if ((skillCount.rows[0]?.count ?? 0) === 0) {
      const skills: Array<[string, string, number, string]> = [
        ['Software & Web Development', 'TypeScript', 92, 'fa-solid fa-code'],
        ['Software & Web Development', 'JavaScript (ES2022+)', 94, 'fa-brands fa-js'],
        ['Software & Web Development', 'HTML5 & CSS3 (Glassmorphism)', 96, 'fa-brands fa-html5'],
        ['Software & Web Development', 'Node.js & Express', 88, 'fa-brands fa-node-js'],
        ['Software & Web Development', 'Neon PostgreSQL & MySQL', 88, 'fa-solid fa-database'],
        ['Software & Web Development', 'PHP & Laravel', 85, 'fa-brands fa-laravel'],
        ['Software & Web Development', 'WordPress & Joomla', 84, 'fa-brands fa-wordpress'],
        ['Software & Web Development', 'Scratch & Turtle Art', 92, 'fa-solid fa-puzzle-piece'],
        ['ICT Management & Systems', 'IT Infrastructure & Networking', 92, 'fa-solid fa-server'],
        ['ICT Management & Systems', 'Hardware & Lab Administration', 94, 'fa-solid fa-desktop'],
        ['ICT Management & Systems', 'Technical Support & Troubleshooting', 95, 'fa-solid fa-screwdriver-wrench'],
        ['ICT Management & Systems', 'XO Laptop Programming', 88, 'fa-solid fa-laptop'],
        ['EdTech & Instructional Design', 'Google Classroom & MS Teams', 96, 'fa-solid fa-chalkboard-user'],
        ['EdTech & Instructional Design', 'GeoGebra, Kahoot & Quizlet', 94, 'fa-solid fa-shapes'],
        ['EdTech & Instructional Design', 'Khan Academy, EduPuzzle & Mentimeter', 90, 'fa-solid fa-graduation-cap'],
        ['EdTech & Instructional Design', 'AI Tools & Prompt Engineering', 92, 'fa-solid fa-robot'],
        ['Productivity & Media', 'Microsoft Office & Google Workspace', 96, 'fa-solid fa-file-excel'],
        ['Productivity & Media', 'Video Production & Graphic Design', 88, 'fa-solid fa-film'],
        ['Languages', 'English (Excellent)', 95, 'fa-solid fa-language'],
        ['Languages', 'Kinyarwanda (Native)', 100, 'fa-solid fa-language'],
        ['Languages', 'French (Good)', 75, 'fa-solid fa-language']
      ];

      let order = 1;
      for (const [category, name, proficiency, icon] of skills) {
        await db.query(
          `INSERT INTO skills (category, name, proficiency, icon, sort_order)
           VALUES ($1,$2,$3,$4,$5)`,
          [category, name, proficiency, icon, order++]
        );
      }
    }

    // 6. Seed & Sync Projects (idempotent by live_url)
    const portfolioProjects = [
      {
        title: 'Excel International Academy (EIA) Official Website',
        category: 'Institutional Platform',
        description:
          'Official digital platform for Excel International Academy (EIA) in Kigali, Rwanda — presenting Cambridge International education, admissions, academics, and school life.',
        technologies: ['TypeScript', 'Web Platform', 'Responsive UI', 'EdTech'],
        live_url: 'https://www.excelinternationalacademy.ac.rw/',
        github_url: 'https://github.com/honore63',
        screenshot_url: '',
        video_url: '',
        document_url: '',
        is_featured: true,
        sort_order: 1
      },
      {
        title: 'EIA Cambridge Report Card & Academic Management System',
        category: 'Academic Management',
        description:
          'Cambridge report card and academic management system built for Excel International Academy to streamline student grading, assessment tracking, and institutional reporting.',
        technologies: ['TypeScript', 'Next.js / React', 'PostgreSQL', 'Academic MIS'],
        live_url: 'https://rexcel-eport-system.vercel.app/',
        github_url: 'https://github.com/honore63',
        screenshot_url: '',
        video_url: '',
        document_url: '',
        is_featured: true,
        sort_order: 2
      },
      {
        title: 'RMS Marks Information System (RMS MIS)',
        category: 'Academic Management',
        description:
          'Comprehensive school portal for Rukara Model School providing access to RMS-MIS, student marks, the Digital Library, Continuous Assessment, and the Examination Centre.',
        technologies: ['TypeScript', 'JavaScript', 'PostgreSQL', 'Vercel'],
        live_url: 'https://rukaramodelschool-mms.vercel.app/',
        github_url: 'https://github.com/honore63',
        screenshot_url: '',
        video_url: '',
        document_url: '',
        is_featured: true,
        sort_order: 3
      },
      {
        title: '21st Century Lesson Plan Generator',
        category: 'EdTech & AI Platform',
        description:
          'AI-powered lesson planning platform for Rwandan schools that automates REB-standard lesson plans using the 5Es instructional model with one click.',
        technologies: ['TypeScript', 'AI Generation', '5Es Model', 'REB Curriculum'],
        live_url: 'https://digitallessonplan.vercel.app/',
        github_url: 'https://github.com/honore63',
        screenshot_url: '',
        video_url: '',
        document_url: '',
        is_featured: true,
        sort_order: 4
      },
      {
        title: '21st Century Teacher Assistance (21st CTA)',
        category: 'EdTech & AI Platform',
        description:
          'Digital teacher assistance platform empowering educators with 21st-century classroom workflows, instructional tools, and technology-enhanced teaching support.',
        technologies: ['TypeScript', 'Full-Stack Web', 'EdTech', 'AI'],
        live_url: 'https://21cta.nexastack.net/',
        github_url: 'https://github.com/honore63',
        screenshot_url: '',
        video_url: '',
        document_url: '',
        is_featured: true,
        sort_order: 5
      },
      {
        title: 'PTR Alumni Network (PTRP Rwanda)',
        category: 'Community & EdTech',
        description:
          'Official digital community for the Primary Teacher Residency Program (PTRP) in Rwanda — connecting resident teachers, alumni, mentors, and model schools.',
        technologies: ['TypeScript', 'Community Platform', 'Vercel', 'Education'],
        live_url: 'https://ptrprogram.vercel.app/',
        github_url: 'https://github.com/honore63',
        screenshot_url: '',
        video_url: '',
        document_url: '',
        is_featured: true,
        sort_order: 6
      },
      {
        title: 'ICT Education Hub',
        category: 'Educational Media',
        description:
          'A dedicated YouTube channel and digital training repository delivering practical tutorials, technology walkthroughs, and classroom ICT integration guides for teachers across Rwanda.',
        technologies: ['YouTube', 'EdTech', 'Teacher CPD', 'Video Production'],
        live_url: 'https://www.youtube.com/@TuyishimeHonore-qt9hd',
        github_url: '',
        screenshot_url: '',
        video_url: 'https://www.youtube.com/embed/jv8X55ZbY-E',
        document_url: '',
        is_featured: false,
        sort_order: 7
      },
      {
        title: 'ICT Integration in Teaching (Classroom Demo)',
        category: 'Educational Media',
        description:
          'Practical classroom demonstration showing hands-on integration of Information and Communication Technology (ICT) tools, digital aids, and learner-centered 5Es strategies.',
        technologies: ['5Es Pedagogy', 'STEM', 'ICT Integration'],
        live_url: 'https://www.youtube.com/watch?v=jv8X55ZbY-E',
        github_url: '',
        screenshot_url: '',
        video_url: 'https://www.youtube.com/embed/jv8X55ZbY-E',
        document_url: '',
        is_featured: false,
        sort_order: 8
      }
    ];

    // Update legacy Digital Lesson Plan URL if present from initial seed
    await db.query(
      `UPDATE projects
       SET title = $1, category = $2, description = $3, technologies = $4::jsonb, live_url = $5, sort_order = 4
       WHERE live_url = 'https://digital-lesson-plan.vercel.app/'`,
      [
        '21st Century Lesson Plan Generator',
        'EdTech & AI Platform',
        'AI-powered lesson planning platform for Rwandan schools that automates REB-standard lesson plans using the 5Es instructional model with one click.',
        JSON.stringify(['TypeScript', 'AI Generation', '5Es Model', 'REB Curriculum']),
        'https://digitallessonplan.vercel.app/'
      ]
    );

    const existingUrlsRes = await db.query<{ live_url: string }>('SELECT live_url FROM projects');
    const existingUrls = new Set(existingUrlsRes.rows.map((r) => r.live_url));

    for (const proj of portfolioProjects) {
      if (existingUrls.has(proj.live_url)) continue;
      await db.query(
        `INSERT INTO projects (
          title, category, description, technologies, live_url, github_url,
          screenshot_url, video_url, document_url, is_featured, sort_order
        ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,$10,$11)`,
        [
          proj.title,
          proj.category,
          proj.description,
          JSON.stringify(proj.technologies),
          proj.live_url,
          proj.github_url,
          proj.screenshot_url,
          proj.video_url,
          proj.document_url,
          proj.is_featured,
          proj.sort_order
        ]
      );
    }

    // 7. Seed Certificates & Verified Documents
    const certCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM certificates'
    );
    if ((certCount.rows[0]?.count ?? 0) === 0) {
      const certs = [
        [
          'Curriculum Vitae (Official PDF)',
          'Honore Tuyishime',
          'CV',
          '2026',
          'Up-to-date professional CV detailing ICT management, STEM teaching, full-stack development, education, and references.',
          '../docs/Certicifacates/Honore curriculum vitae ORG.pdf',
          '#ff5e13'
        ],
        [
          'Primary Teaching Residency Program (PTRP) Certificate',
          'TTC De La Salle / FSU / MINEDUC / REB',
          'Teaching',
          '2024',
          'Certificate of Completion for the Primary Teaching Residency Program focusing on 5Es pedagogy, ICT integration, and English instruction.',
          '../docs/Document/PTR P Certificate .pdf',
          '#10b981'
        ],
        [
          'A2 Teaching Diploma (SME)',
          'TTC Matimba',
          'Academic',
          '2023',
          'A2 Diploma in Teaching specializing in Science and Mathematics Education (SME).',
          '../docs/Document/A2 TTC _SME_CERTIFICATE .pdf',
          '#0ea5e9'
        ],
        [
          'Certificate in Theology (90% Aggregate)',
          'Promise Bible Centre (PBC)',
          'Theology',
          '2024',
          '34-Course Theology Program certificate with 90% aggregate score in Biblical Hermeneutics, Systematic Theology, and Pastoral Ministry.',
          '../docs/Certicifacates/Certificate in Theology .pdf',
          '#d97706'
        ],
        [
          'CPD ITMS Certificate',
          'University of Rwanda – College of Education (UR-CE) & REB',
          'STEM & EdTech',
          '2024',
          'Continuous Professional Development in Innovative Teaching Methodologies for Sciences.',
          '../docs/Certicifacates/CERTIFICATE URCE _ CPD ITMS .pdf',
          '#0284c7'
        ],
        [
          'Microsoft Certified Educator',
          'Microsoft / UNESCO ICT Framework',
          'EdTech',
          '2024',
          'Global technology literacy credential validating classroom ICT integration competency.',
          '../docs/Certicifacates/240102_RECRUITMENT_2311140955_26_001.pdf',
          '#4f46e5'
        ],
        [
          'AI Literacy Digital Credential',
          'IBM SkillsBuild',
          'Artificial Intelligence',
          '2025',
          'Professional validation of AI fundamentals, machine ethics, and practical AI literacy.',
          '../docs/Certicifacates/Completion Certificate _ SkillsBuild_Accepting the AI Literacy Digital Credential.pdf',
          '#0f172a'
        ],
        [
          'One Million Prompts Certificate',
          'Prompters Initiative',
          'Artificial Intelligence',
          '2026',
          'Specialized AI prompting certificate validating advanced prompt engineering workflows.',
          '../docs/Certicifacates/260110_RECRUITMENT_2311140955_26_001.pdf',
          '#f97316'
        ],
        [
          'AI Impact Policy & Training Certificate',
          'Professional AI Development',
          'Artificial Intelligence',
          '2026',
          'Training certificate in AI policy, educational impact, and digital instruction.',
          '../docs/Certicifacates/260108_RECRUITMENT_2311140955_26_001.pdf',
          '#db2777'
        ],
        [
          'Introduction to Artificial Intelligence',
          'IBM SkillsBuild',
          'Artificial Intelligence',
          '2025',
          'Foundation certificate covering AI concepts, logic, and core principles.',
          '../docs/Certicifacates/Completion Certificate _ SkillsBuild_Introduction to Artificial Intelligence.pdf',
          '#64748b'
        ],
        [
          'Exploring Artificial Intelligence',
          'IBM SkillsBuild',
          'Artificial Intelligence',
          '2025',
          'Intermediate certification on real-world implications and applications of AI.',
          '../docs/Certicifacates/Completion Certificate _ SkillsBuild_Exploring Artificial Intelligence.pdf',
          '#f97316'
        ],
        [
          'Interacting with Artificial Intelligence',
          'IBM SkillsBuild',
          'Artificial Intelligence',
          '2025',
          'Practical module validating effective human-AI interaction workflows.',
          '../docs/Certicifacates/Completion Certificate _ SkillsBuild_Interacting with AI.pdf',
          '#f97316'
        ],
        [
          'SkillsBuild Foundation & Credly Identity',
          'IBM SkillsBuild',
          'Digital Literacy',
          '2025',
          'Verified IBM SkillsBuild digital credentialing and foundation completion.',
          '../docs/Certicifacates/Completion Certificate _ SkillsBuild.pdf',
          '#334155'
        ],
        [
          'Day of AI Rwanda Certificate',
          'Day of AI Rwanda',
          'Artificial Intelligence',
          '2025',
          'Certificate of participation and commitment to AI literacy in Rwandan education.',
          '../docs/Certicifacates/Honore_TUYISHIME_FAP5HA_Certificate (1).pdf',
          '#0ea5e9'
        ],
        [
          'Personal Christian Testimony',
          'Honore Tuyishime',
          'Ministry',
          '2024',
          'Written testimony detailing faith, discipleship, and service to the Gospel.',
          '../docs/Certicifacates/CHRISTIAN TESTIMONY OF HONORE TUYISHIME.pdf',
          '#d97706'
        ]
      ];

      let order = 1;
      for (const [title, issuer, category, issue_period, description, file_url, accent_color] of certs) {
        await db.query(
          `INSERT INTO certificates (title, issuer, category, issue_period, description, file_url, accent_color, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [title, issuer, category, issue_period, description, file_url, accent_color, order++]
        );
      }
    }

    // 8. Seed Publications & Ministry Teachings
    const pubCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM publications'
    );
    if ((pubCount.rows[0]?.count ?? 0) === 0) {
      const pubs = [
        {
          title: 'Integrating ICT in Classroom Teaching (5Es Pedagogical Approach)',
          category: 'EdTech & Pedagogy',
          summary:
            'Practical demonstration and teaching methodology for bringing digital tools, interactive media, and student-centered inquiry into Rwandan STEM classrooms.',
          body: 'Focuses on bridging traditional instruction with technology-enabled learning using Google Classroom, GeoGebra, and interactive formative assessment.',
          external_url: 'https://www.youtube.com/watch?v=jv8X55ZbY-E',
          video_url: 'https://www.youtube.com/embed/jv8X55ZbY-E',
          published_date: '2025',
          sort_order: 1
        },
        {
          title: 'PBC Preaching & Homiletics Lesson',
          category: 'Theology & Ministry',
          summary:
            'Homiletics teaching and sermon preparation delivered at Promise Bible Centre (PBC) in Kigali, Rwanda.',
          body: 'Rooted in Matthew 28:19 and Acts 1:8, equipping believers in biblical exposition and Christ-centered service.',
          external_url: 'https://youtu.be/9FSDNYlUieU?si=j-H62Ybqfr5esCMJ',
          video_url: 'https://www.youtube.com/embed/9FSDNYlUieU?rel=0&modestbranding=1',
          published_date: '2025',
          sort_order: 2
        },
        {
          title: 'Personal Christian Testimony of Honore Tuyishime',
          category: 'Faith & Biography',
          summary:
            'A personal account of conversion, discipleship, and integrating Christian integrity into education and technology leadership.',
          body: 'Available as a full readable PDF document in the Interactive Document Center and Ministry page.',
          external_url: '../docs/Certicifacates/CHRISTIAN TESTIMONY OF HONORE TUYISHIME.pdf',
          video_url: '',
          published_date: '2024',
          sort_order: 3
        }
      ];

      for (const pub of pubs) {
        await db.query(
          `INSERT INTO publications (
            title, category, summary, body, external_url, video_url, published_date, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [
            pub.title,
            pub.category,
            pub.summary,
            pub.body,
            pub.external_url,
            pub.video_url,
            pub.published_date,
            pub.sort_order
          ]
        );
      }
    }

    // 9. Seed Page Settings & Unique AI Backgrounds
    const pageCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM page_settings'
    );
    if ((pageCount.rows[0]?.count ?? 0) === 0) {
      const pages = [
        ['index', 'Honore Tuyishime | ICT Educator, IT Manager & Full-Stack Developer', 'Home', 'Official portfolio of Honore Tuyishime — ICT Teacher & IT Manager at Excel International Academy, Full-Stack Developer, and EdTech Innovator.', 'Honore Tuyishime', 'Empowering Education Through Technology, Innovation and Digital Transformation.', 'assets/images/backgrounds/bg-home.jpg', 0.65, 1],
        ['about', 'About Me | Honore Tuyishime', 'About Me', 'Discover the multidisciplinary journey of Honore Tuyishime across ICT, STEM education, software engineering, and theology.', 'About Honore Tuyishime', 'Multidisciplinary Educator, ICT Leader & Software Developer', 'assets/images/backgrounds/bg-about.jpg', 0.68, 2],
        ['roles', 'Professional Experience | Honore Tuyishime', 'Experience', 'Professional leadership roles including ICT Teacher & IT Manager at Excel International Academy and prior tenure at Rukara Model School.', 'Professional Experience', 'ICT Management, STEM Instruction & Teacher Capacity Building', 'assets/images/backgrounds/bg-experience.jpg', 0.68, 3],
        ['education', 'Educational Background | Honore Tuyishime', 'Education', 'Academic qualifications and theological studies from ULK, TTC De La Salle, TTC Matimba, and Promise Bible Centre.', 'Educational Background', 'Academic Excellence & Continuous Learning', 'assets/images/backgrounds/bg-education.jpg', 0.68, 4],
        ['development', 'Skills & Expertise | Honore Tuyishime', 'Skills', 'Technical proficiency in TypeScript, JavaScript, Node.js, Neon PostgreSQL, IT management, AI tools, and EdTech.', 'Skills & Professional Development', 'Technology Stack, ICT Mastery & Teacher CPD', 'assets/images/backgrounds/bg-development.jpg', 0.68, 5],
        ['projects', 'Projects & Innovations | Honore Tuyishime', 'Projects', 'Explore full-stack software systems and educational technology platforms built by Honore Tuyishime.', 'Projects & Digital Innovations', 'Software Engineering & EdTech Platforms', 'assets/images/backgrounds/bg-projects.jpg', 0.68, 6],
        ['cv', 'Achievements & Certifications | Honore Tuyishime', 'Achievements', 'Curriculum Vitae, verified academic diplomas, IBM & Microsoft credentials, and professional references.', 'Achievements & Certifications', 'Verified Credentials, Diplomas & References', 'assets/images/backgrounds/bg-cv.jpg', 0.68, 7],
        ['ministry', 'Publications & Ministry | Honore Tuyishime', 'Publications', 'Christian ministry archives, homiletics teachings, theological reflections, and educational demonstrations.', 'Publications & Ministry', 'Transformational Teaching, Discipleship & Media Archives', 'assets/images/backgrounds/bg-ministry.jpg', 0.68, 8],
        ['contact', 'Contact | Honore Tuyishime', 'Contact', 'Connect with Honore Tuyishime for ICT consulting, software development, education partnerships, or speaking.', 'Get in Touch', 'Collaborate on EdTech, Software Systems & Training', 'assets/images/backgrounds/bg-contact.jpg', 0.68, 9]
      ] as const;

      for (const [slug, title, nav_label, meta_description, hero_title, hero_subtitle, background_image, overlay_opacity, sort_order] of pages) {
        await db.query(
          `INSERT INTO page_settings (
            slug, title, nav_label, meta_description, hero_title, hero_subtitle,
            background_image, overlay_opacity, is_visible, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE,$9)
          ON CONFLICT (slug) DO NOTHING`,
          [slug, title, nav_label, meta_description, hero_title, hero_subtitle, background_image, overlay_opacity, sort_order]
        );
      }
    }

    // 10. Seed Media Library with existing assets
    const mediaCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM media_items'
    );
    if ((mediaCount.rows[0]?.count ?? 0) === 0) {
      const mediaSeeds: Array<[string, string, string, string]> = [
        ['Official Profile Portrait', 'Image', 'image/jpeg', 'assets/images/profile.jpg'],
        ['Milestone & Classroom Portrait', 'Image', 'image/jpeg', 'assets/images/WhatsApp Image 2026-10-12 at 5.53.36 PM.jpeg'],
        ['Home Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-home.jpg'],
        ['About Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-about.jpg'],
        ['Experience Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-experience.jpg'],
        ['Projects Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-projects.jpg'],
        ['Education Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-education.jpg'],
        ['Skills Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-development.jpg'],
        ['Achievements Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-cv.jpg'],
        ['Ministry Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-ministry.jpg'],
        ['Contact Background (AI)', 'Background', 'image/jpeg', 'assets/images/backgrounds/bg-contact.jpg'],
        ['Gallery Photo 1 – Portrait', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-1.jpeg'],
        ['Gallery Photo 2 – PBC Award Ceremony', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-2.jpeg'],
        ['Gallery Photo 3 – PBC Class Cohort', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-3.jpeg'],
        ['Gallery Photo 4 – Graduation Gown', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-4.jpeg'],
        ['Gallery Photo 5 – Full Celebration', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-5.jpeg'],
        ['Gallery Photo 6 – Hat Toss', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-6.jpeg'],
        ['Gallery Photo 7 – Certificates Group', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-7.jpeg'],
        ['Gallery Photo 8 – Certificate Presentation', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-8.jpeg'],
        ['Gallery Photo 9 – Family Moment', 'Gallery', 'image/jpeg', 'assets/images/gallery/photo-9.jpeg'],
        ['Official Curriculum Vitae', 'Certificate', 'application/pdf', '../docs/Certicifacates/Honore curriculum vitae ORG.pdf'],
        ['PTRP Certificate', 'Certificate', 'application/pdf', '../docs/Document/PTR P Certificate .pdf'],
        ['A2 Teaching Diploma (SME)', 'Certificate', 'application/pdf', '../docs/Document/A2 TTC _SME_CERTIFICATE .pdf'],
        ['Certificate in Theology (PBC)', 'Certificate', 'application/pdf', '../docs/Certicifacates/Certificate in Theology .pdf']
      ];

      for (const [title, category, mime_type, file_url] of mediaSeeds) {
        await db.query(
          `INSERT INTO media_items (title, category, mime_type, file_url)
           VALUES ($1,$2,$3,$4)`,
          [title, category, mime_type, file_url]
        );
      }
    }

    // 11. Seed Appearance Settings
    await db.query(
      `INSERT INTO site_settings (key, value)
       VALUES ('appearance', $1::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify(DEFAULT_APPEARANCE)]
    );

    // 12. Seed Contact Settings (Destination Protected)
    await db.query(
      `INSERT INTO site_settings (key, value)
       VALUES ('contact_settings', $1::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify(DEFAULT_CONTACT_SETTINGS)]
    );

    // 13. Seed CV Published Config & Initial Version History
    const existingProjects = await db.query<{ id: number }>(
      'SELECT id FROM projects WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC'
    );
    const defaultCvWithProjects: CvConfig = {
      ...DEFAULT_CV_CONFIG,
      selectedProjectIds: existingProjects.rows.slice(0, 6).map((r) => r.id)
    };
    const cvPubInserted = await db.query(
      `INSERT INTO site_settings (key, value)
       VALUES ('cv_published', $1::jsonb)
       ON CONFLICT (key) DO NOTHING
       RETURNING key`,
      [JSON.stringify(defaultCvWithProjects)]
    );
    if (cvPubInserted.rowCount && cvPubInserted.rowCount > 0) {
      await db.query(
        `INSERT INTO cv_versions (version_label, status, snapshot, created_by, published_at)
         VALUES ('v1.0 Initial Release', 'published', $1::jsonb, 'system', NOW())`,
        [JSON.stringify(defaultCvWithProjects)]
      );
    }

    // 14. Seed CV Languages (only if empty)
    const langCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM cv_languages'
    );
    if ((langCount.rows[0]?.count ?? 0) === 0) {
      const langs = [
        ['English', 'Excellent', 'Excellent', 'Excellent', 'Excellent', 1],
        ['Kinyarwanda', 'Excellent', 'Excellent', 'Excellent', 'Excellent', 2]
      ] as const;
      for (const [language, speaking, listening, reading, writing, sort_order] of langs) {
        await db.query(
          `INSERT INTO cv_languages (language, speaking, listening, reading, writing, sort_order, is_published)
           VALUES ($1,$2,$3,$4,$5,$6,TRUE)`,
          [language, speaking, listening, reading, writing, sort_order]
        );
      }
    }

    // 15. Seed CV References (HIDDEN from public and PDF by default!)
    const refCount = await db.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM cv_references'
    );
    if ((refCount.rows[0]?.count ?? 0) === 0) {
      const refs = [
        ['Br. BIZIYAREMYE Ferdinand', 'Coordinator of Primary Teacher Residence Program (PTRP)', 'TTC De La Salle Byumba', '+250 789 139 618', '', 1],
        ['Dr. Barnabas Muyengwa', 'Principal', 'Rukara Model School of Sciences & Mathematics', '+250 792 045 452', '', 2],
        ['Erick Iyamuremyi', 'Head of PISQUARE & Director of Studies', 'Rukara Model School', '+250 788 244 491', '', 3],
        ['MURWANYI Isaie', 'Principal', 'TTC Matimba', '+250 785 368 119', '', 4],
        ['MANIRIHO Eldad Willy', 'Director of Studies', 'GS Kagitumba', '+250 782 463 210', '', 5]
      ] as const;
      for (const [name, position, organization, phone, email, sort_order] of refs) {
        await db.query(
          `INSERT INTO cv_references (name, position, organization, phone, email, sort_order, is_visible_public, include_in_pdf)
           VALUES ($1,$2,$3,$4,$5,$6,FALSE,FALSE)`,
          [name, position, organization, phone, email, sort_order]
        );
      }
    }
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}
