'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();
    
    await queryInterface.bulkInsert('courses', [
      {
        id: 1, code: 'CS1180', name: 'Computer Science I (IW)', credits: 4,
        description: 'Introduction to object-oriented programming, variables, data types, control flow, arrays, and methods.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 2, code: 'CS1180L', name: 'Computer Science I Laboratory', credits: 0,
        description: 'Required laboratory for CS 1180.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 3, code: 'CS1181', name: 'Computer Science II (IW)', credits: 4,
        description: 'Advanced programming concepts and data structures.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 4, code: 'CS1181L', name: 'Computer Science II Laboratory', credits: 0,
        description: 'Required laboratory for CS 1181.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 5, code: 'CS2200', name: 'Discrete Structures and Their Algorithms', credits: 4,
        description: 'Focuses on discrete structures, algorithms, and formal argumentation for computer science.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 6, code: 'CS2200R', name: 'Discrete Structures and Their Algorithms Recitation', credits: 0,
        description: 'Required recitation for CS 2200.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 7, code: 'CS3100', name: 'Data Structures and Algorithms', credits: 3,
        description: 'Implementation of data and control structures, with an introduction to complexity and analysis.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 8, code: 'CS3180', name: 'Comparative Languages', credits: 3,
        description: 'Explores fundamental concepts of modern programming languages.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 9, code: 'CS3200', name: 'Theoretical Foundations of Computing', credits: 3,
        description: 'Introduction to formal languages, automata, and computability theory.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 10, code: 'CEG2350', name: 'Operating System Concepts and Usage', credits: 4,
        description: 'Introduction to Linux and Windows operating systems, including scripting and networking.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 11, code: 'CEG3310', name: 'Computer Organization', credits: 4,
        description: 'Covers the organization and operation of digital computers.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 12, code: 'CEG4110', name: 'Introduction to Software Engineering (IW)', credits: 3,
        description: 'Concepts of software engineering, including development life-cycles, design, and project management.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 13, code: 'CEG4980', name: 'Team Projects I (IW)', credits: 3,
        description: 'A summative team design project.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 14, code: 'CEG4981', name: 'Team Projects II (IW)', credits: 3,
        description: 'Continuation of CEG 4980, where a team implements and tests a system design.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 15, code: 'CEG2170', name: 'Introduction to C Programming for Scientists and Engineers', credits: 4,
        description: 'Basic engineering problem solving using the C programming language. Topics include loops, selection, input/output, functions, arrays, pointers, and dynamic memory.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 16, code: 'CEG2350', name: 'Operating System Concepts and Usage', credits: 4,
        description: 'Introduction to Linux and Windows operating systems. Topics include command line, files, processes, scripting, and networking.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 17, code: 'CEG2400', name: 'Introduction to PC Networking', credits: 3,
        description: 'Introduction to networking technologies, including infrastructure, protocols, administration, and security.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 18, code: 'CEG2410', name: 'System Administration', credits: 3,
        description: 'Install, configure, and maintain a modern server-based operating system.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 19, code: 'CEG3400', name: 'Introduction to Cyber Security', credits: 3,
        description: 'Essential security knowledge in modern cyberspace, covering data, host, infrastructure, human, and economics.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 20, code: 'CEG3410', name: 'Introduction to Digital Forensics', credits: 3,
        description: 'Digital forensics in computers and networks, including how to collect, interpret, and use digital materials.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 21, code: 'CEG4424', name: 'Security Attacks and Defenses (IW)', credits: 3,
        description: 'Explores cyber attacks and defenses with hands-on labs in a virtual environment.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 22, code: 'CEG4430', name: 'Cyber Network Security', credits: 3,
        description: 'Focuses on security vulnerabilities, threats, attacks, and mitigation in cyber networks.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 23, code: 'CEG4980', name: 'Team Projects I (IW)', credits: 3,
        description: 'A summative team design project building on previous coursework.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 24, code: 'CEG4981', name: 'Team Projects II (IW)', credits: 3,
        description: 'Continuation of CEG 4980, where students implement and test a design.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 25, code: 'CS1000', name: 'Technology and Society (GI, IW)', credits: 3,
        description: 'Examines the consequences of technology on society, exploring social, ethical, and legal topics.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 26, code: 'CS1160', name: 'Introduction to Computer Programming', credits: 4,
        description: 'Basic concepts of programming in Python, including input/output, data types, and object-oriented design.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 27, code: 'CS1180', name: 'Computer Science I (IW)', credits: 4,
        description: 'Introduction to object-oriented programming in Java, covering variables, control flow, and arrays.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 28, code: 'CS2800', name: 'Web Development I', credits: 3,
        description: 'Introduction to web design using HTML, CSS, and client-side scripting like JavaScript.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 29, code: 'CS3170', name: 'Mobile Application Development', credits: 3,
        description: 'Project-focused course on developing software for mobile devices, specifically iOS.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 30, code: 'CS3700', name: 'Introduction to Databases & Modeling', credits: 3,
        description: 'Relational client-server database design and access techniques, including SQL.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 31, code: 'MIS3000', name: 'Fundamentals of Information Systems', credits: 3,
        description: 'Introduces contemporary information systems and their value in a global organization. Covers key components like people, software, hardware, data, and networks.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 32, code: 'MIS3810', name: 'Introduction to Business Data', credits: 3,
        description: 'An introduction to identifying, gathering, managing, visualizing, and analyzing data for business decision-making.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 33, code: 'MIS3820', name: 'Data Mining for Business', credits: 3,
        description: 'Examines data mining tools and techniques for recognizing patterns and making predictions.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 34, code: 'MIS3840', name: 'Data Visualization for Business', credits: 3,
        description: 'Introduces principles and techniques of data visualization in business.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 35, code: 'EC3170', name: 'Intermediate Macroeconomics', credits: 3,
        description: 'Analysis of national economic problems including inflation, unemployment, and public policy.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 36, code: 'EC4090', name: 'Introduction to Econometrics', credits: 3,
        description: 'Use of statistical techniques to manage and analyze data and create econometric models.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 37, code: 'EC4120', name: 'Economic Forecasting', credits: 3,
        description: 'Techniques and theories used in forecasting.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 38, code: 'EC4440', name: 'Problems in Economic Development', credits: 3,
        description: 'Explores theories of economic development and their relationship to poverty.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 39, code: 'FIN3220', name: 'Financial Data Analytics', credits: 3,
        description: 'Introduction to financial data analytics and the application of financial data sets.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 40, code: 'MIS4300', name: 'Business Analytics', credits: 3,
        description: 'Business intelligence, data visualization, and data warehousing.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 41, code: 'MIS4600', name: 'Geographic Information Systems for Business', credits: 3,
        description: 'Principles and tools for creating and managing geographic data in business decision-making.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 42, code: 'MIS4700', name: 'Data Science for Business Applications', credits: 3,
        description: 'Overview of the data analytics pipeline, from collection to modeling and interpretation.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 43, code: 'MKT3500', name: 'Marketing Research and Decision Making', credits: 3,
        description: 'Provides the process and techniques of marketing research.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 44, code: 'MKT4100', name: 'Digital Marketing', credits: 3,
        description: 'Basic principles of internet marketing, including search engine optimization and web analytics.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 45, code: 'MKT4650', name: 'Marketing Analytics', credits: 3,
        description: 'Analysis of online and internal company data with an emphasis on application and recommendations.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 46, code: 'MKT4670', name: 'Marketing Analytics: Tools and Insights', credits: 3,
        description: 'Hands-on experience with analytical tools for marketing decisions.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 47, code: 'MKT4690', name: 'Marketing Analytics: Big Data and Predictions', credits: 3,
        description: 'Learn predictive analytics, data mining, and other methods for big data.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 48, code: 'SCM4250', name: 'Supply Chain Information Management', credits: 3,
        description: 'Practices and technologies for managing supply chain information.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 49, code: 'MTH2300', name: 'Calculus I', credits: 4,
        description: 'Covers limits, derivatives, applications of the derivative, and the definite integral.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 50, code: 'MTH2310', name: 'Calculus II', credits: 4,
        description: 'Integration techniques, applications of integrals, infinite sequences and series, and Taylor and Maclaurin Series.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 51, code: 'MTH2530', name: 'Elementary Linear Algebra', credits: 3,
        description: 'Covers matrices, linear systems of equations, determinants, vector spaces, and eigenvalues.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 52, code: 'MTH2320', name: 'Calculus III', credits: 4,
        description: 'Vector functions, partial derivatives, multiple integrals, and vector fields.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 53, code: 'MTH2330', name: 'Differential Equations', credits: 3,
        description: 'Elementary first-order equations, linear equations, and Laplace transforms.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 54, code: 'MTH2350', name: 'Differential Equations with Matrix Algebra', credits: 4,
        description: 'Introduction to differential equations combined with matrix theory.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 55, code: 'MTH2570', name: 'Discrete Mathematics for Computing', credits: 4,
        description: 'Discrete mathematics with an emphasis on mathematical induction and algorithm analysis.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      },
      {
        id: 56, code: 'MTH2800', name: 'Writing Mathematical Proofs', credits: 3,
        description: 'Introduction to logic and techniques used in mathematical proofs.',
        semesterOffered: 'both', createdAt: now, updatedAt: now
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('courses', null, {});
  }
};