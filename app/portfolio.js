// Public copy is grounded in PROFILE.md and its owner-confirmed updates.
export const navigation = [
    ['about', 'About'], ['experience', 'Experience'], ['research', 'Research'],
    ['software', 'Software'], ['education', 'Education'], ['contact', 'Contact'],
];

export const profile = {
    name: 'Abdus Saboor',
    portrait: null,
    industry: 'I spent over four years at Cognizant, advancing from trainee to Senior Software Engineer. I built Java services that processed millions of records for a US retailer.',
    research: 'At the American University of Sharjah, I’ve deepened my understanding of machine learning through coursework and collaborative projects. One of these led to a published paper I coauthored on background music removal using a TCN and a Conformer. My thesis explores how machine learning and blockchain can help secure federated learning in IoT systems.',
    location: 'Based in the UAE',
    availability: 'Available full-time after Fall 2026',
    interests: 'I’m interested in software engineering, ML engineering, and applied research roles in the UAE or remotely.',
    emails: ['abdussaboor@gaffari.com', 'gaffari98@gmail.com'],
    phone: '+971 529178807',
    links: [
        { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/gaffari98/' },
        { label: 'GitHub', icon: 'github', href: 'https://github.com/abdussaboor98' },
        { label: 'X', icon: 'twitter-x', href: 'https://x.com/abdussaboor98' },
    ],
};

export const experience = [
    {
        organization: 'American University of Sharjah', role: 'Graduate Teaching Assistant',
        dates: 'Spring 2025 · Fall 2025 · Spring 2026', context: 'Sharjah, UAE · Completed',
        summary: 'I guided students through exercises and graded their work in Programming in C Lab and Digital Systems Lab.',
        tags: ['C programming', 'Digital systems', 'Lab instruction'],
    },
    {
        organization: 'Cognizant', role: 'Full-stack developer',
        dates: 'December 2019–July 2024', context: 'Chennai and Hyderabad, India · Senior Software Engineer, April–July 2024',
        summary: 'I helped modernize a US retailer’s merchandising systems.',
        details: [
            'Built services and batch jobs with Spring Boot, Spring Batch, and Kafka to process millions of records under service-level agreements.',
            'Developed reusable libraries and automation tools.',
            'Reviewed code, tested changes, and resolved production issues.',
        ],
        progression: [
            ['Programmer Analyst Trainee', 'Dec 2019–Dec 2020'],
            ['Junior Software Engineer', 'Dec 2020–Jan 2022'],
            ['Software Engineer', 'Jan 2022–Mar 2024'],
            ['Senior Software Engineer', 'Apr–Jul 2024'],
        ],
        tags: ['Java', 'Spring Boot', 'Spring Batch', 'Kafka', 'Microservices'],
    },
    {
        organization: 'idealabs', role: 'Intern', dates: 'August 2018–May 2019',
        context: 'Greater Hyderabad Area, India',
    },
];

export const projects = [
    {
        id: 'tacit', group: 'research', title: 'TACIT: TCN and Conformer Integrated Two-Stream Model for Background Music Removal',
        summary: 'We combined a temporal convolutional network and a Conformer to suppress background music while preserving speech and environmental sounds. We evaluated the model on a custom dataset of audio mixtures.',
        tags: ['TCN', 'Conformer', 'Audio separation', 'Model evaluation'],
        status: 'Published in the ICCAI 2026 proceedings',
        contribution: 'Main coauthor',
        links: [
            { label: 'View paper', href: 'https://dl.acm.org/doi/10.1145/3821244.3821336' },
            { label: 'View code', href: 'https://github.com/abdussaboor98/tacit_bg_music_removal' },
        ],
    },
    {
        id: 'tinyml', group: 'research', title: 'Target-Speaker Keyword Spotting Under Overlapping Speech for TinyML Devices: Milestone #4 Report',
        summary: 'We studied how to detect an enrolled speaker saying “yes” while someone else was talking. The Arduino Nano 33 BLE Sense had to process the audio locally within tight memory and latency limits.',
        tags: ['TinyML', 'Arduino', 'Keyword spotting', 'Speaker conditioning', 'Embedded inference'],
        status: 'Academic team project · Unpublished', contribution: 'Main coauthor',
    },
    {
        id: 'sign-language', group: 'research', title: 'Joint-based Isolated Sign Language Recognition using a TCN for ArSL with Mobile Deployment',
        summary: 'Jisr uses skeletal landmarks to recognize individual signs in Arabic Sign Language. We tested the model on signers excluded from training and quantized it for mobile use.',
        tags: ['MediaPipe', 'TCN', 'Data augmentation', 'Quantization', 'Mobile inference'],
        status: 'Academic team project · Unpublished', contribution: 'Main coauthor',
        screenshots: [
            {
                src: '/images/jisr-home.webp', title: 'Jisr home screen',
                alt: 'Arrows connect the Jisr home screen to the video picker and camera.',
                caption: 'Record a sign with the camera or choose a video from the phone’s gallery.',
            },
            {
                src: '/images/jisr-record.webp', title: 'Prediction confidence',
                alt: 'The results screen ranks “University” above “Please” and the other signs.',
                caption: 'Jisr ranks “University” first in this example. The chart compares confidence scores for all ten signs.',
            },
            {
                src: '/images/jisr-upload.webp', title: 'Video processing',
                alt: 'The video picker, processing checklist, and timing breakdown for a prediction of “Hi”.',
                caption: 'The timing breakdown shows how long Jisr took to decode the clip, extract landmarks, and predict the sign.',
            },
            {
                src: '/images/jisr-glossary.webp', title: 'Bilingual glossary',
                alt: 'English and Arabic entries for “Hi” and “Please” alongside a video of the greeting.',
                caption: 'Look up a sign in English or Arabic and play a short video to see how to perform it.',
            },
            {
                src: '/images/jisr-stats.webp', title: 'Prediction history',
                alt: 'A summary of four predictions with processing times and feedback for individual clips.',
                caption: 'This example session covers four predictions. The history shows processing time and user feedback for each clip.',
            },
        ],
    },
    {
        id: 'fog-computing', group: 'research', title: 'Collaborative Fault Tolerance in Fog Computing Using Reverse Auction and Gossip Mechanism',
        summary: 'We simulated container migration between independently managed fog nodes. Assuming perfect fault prediction, we used gossip protocols, reverse auctions, and trust scores to decide where to move each container.',
        tags: ['iFogSim2', 'Fog computing', 'Gossip protocols', 'Reverse auctions', 'Simulation'],
        status: 'Academic team project · Unpublished', contribution: 'Main coauthor',
    },
    {
        id: 'insurance-fraud', group: 'research', title: 'Novel Approach to deal with Data Imbalance in Automobile Insurance Fraud Data',
        summary: 'To address class imbalance in auto insurance claims, we generated synthetic samples with TVAE. We compared this approach with SMOTE and ADASYN using XGBoost and Random Forest classifiers.',
        tags: ['TVAE', 'XGBoost', 'Random Forest', 'Synthetic data', 'Class balancing'],
        status: 'Academic team project · Unpublished', contribution: 'Main coauthor',
    },
    {
        id: 'flight-delay', group: 'research', title: 'Optimizing Flight Departure Delay Predictions at Dubai Airport Using Machine Learning Techniques',
        summary: 'We combined flight records with weather and airport activity data to predict whether flights would depart on time. We balanced the classes, tuned the models, and compared their predictions.',
        tags: ['Classification', 'Data preprocessing', 'Class balancing', 'Model tuning'],
        status: 'Academic team project · Unpublished', contribution: 'Main coauthor',
    },
    {
        id: 'circuit-sizing', group: 'research', title: 'Analog Circuit Sizing using Decision Transformer',
        summary: 'Our team explored whether a Decision Transformer could learn to size analog circuits by studying sequences of design decisions that a DDPG agent made in AnalogGym.',
        tags: ['Decision Transformer', 'DDPG', 'AnalogGym', 'Offline trajectory modeling'],
        status: 'Academic team project · Unpublished', contribution: 'Contributing coauthor · Limited role',
    },
    {
        id: 'tweetapp', group: 'software', title: 'TweetApp',
        summary: 'During full-stack training, I worked on an app for sharing posts. It used Kafka and WebSockets to update a live feed and Redux to manage state in React.',
        tags: ['Java / Spring Boot', 'React / Redux', 'Kafka', 'WebSockets', 'MySQL', 'AWS'],
        status: 'Full-stack engineering training',
        links: [{ label: 'View code', href: 'https://github.com/abdussaboor98/tweet-app' }],
    },
    {
        id: 'healthcare-records', group: 'software', title: 'Healthcare Records',
        summary: 'Administrators could upload patient and physician details. Users could then look up records by patient ID through an Angular interface backed by Spring Boot and MySQL.',
        tags: ['Java', 'Spring Boot', 'Angular 8', 'MySQL', 'Full-stack development'],
        status: 'Training project',
    },
    {
        id: 'stock-market', group: 'software', title: 'Stock Market Charts',
        summary: 'Administrators imported daily stock prices from Excel. Users could chart prices for two companies over the same period or compare one company’s prices across different periods.',
        tags: ['Java', 'Spring Boot', 'Angular 8', 'MySQL', 'Data import', 'Data comparison'],
        status: 'Training project',
        links: [{ label: 'View code', href: 'https://github.com/abdussaboor98/StockView-StockMarketCharting' }],
    },
    {
        id: 'blockchain', group: 'software', title: 'Blockchain identity verification',
        summary: 'For my undergraduate final project, I worked on a prototype for immigration identity checks using Ethereum. It included a web application and a Python interface for controlling a gate.',
        tags: ['Ethereum', 'Solidity', 'Python', 'HTML / CSS', 'JavaScript', 'DApp development'],
        status: 'Undergraduate final project',
        links: [{ label: 'View code', href: 'https://github.com/abdussaboor98/criminal-loc-blockchain' }],
    },
];

export const education = [
    {
        degree: 'M.S. in Machine Learning', institution: 'American University of Sharjah',
        dates: 'Fall 2024–present', note: 'Expected graduation: Fall 2026',
        description: 'For my thesis, I’m studying how machine learning and blockchain can help secure federated learning.',
    },
    {
        degree: 'B.E. in Information Technology', institution: 'Deccan College of Engineering & Technology, Osmania University',
        dates: '2015–2019',
    },
];
