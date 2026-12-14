export const PERSONAL_INFO = {
  name: "Monishwar M C",
  title: "AI/ML | FULL-STACK SOFTWARE ENGINEER",
  location: "Madarahalli, Krishnagiri, Tamil Nadu, India",
} as const;

export const CONTACT = {
  location: "Madarahalli, Krishnagiri, Tamil Nadu, India",
  linkedin: "https://www.linkedin.com/in/monishwar/",
  github: "https://github.com/monishwarmc?tab=repositories",
  mobile: "+91-9360124835",
  whatsapp: "https://wa.me/qr/NQXY3IAL5E4DJ1",
  email: "monishwar369@gmail.com",
} as const;

export const SUMMARY =
  "I’m a Software Engineer focused on building intelligent, full-stack applications with AI at the core. My background combines mechanical engineering and industrial experience with hands-on software and AI/ML development. I build products end-to-end—from interactive frontends and backend APIs to databases, AI services, and deployment. I work with Python, FastAPI, React, Next.js, TypeScript, PostgreSQL, PyTorch, Computer Vision, RAG, embeddings, and LLM applications, and I enjoy turning ideas into working products rather than just prototypes. Currently, I’m exploring how AI can interact with software in more natural and engaging ways—including 3D, conversational interfaces, computer vision, and intelligent agents.";

export const SKILLS = {
  programmingLanguages: [
    "Python",
    "Java",
    "TypeScript",
    "JavaScript",
    "C",
    "Solidity",
  ],

  aiMachineLearning: [
    "Machine Learning",
    "PyTorch",
    "Scikit-learn",
    "Computer Vision",
    "OpenCV",
    "Transfer Learning",
    "Transformers",
    "Large Language Models",
    "Retrieval-Augmented Generation",
    "Semantic Search",
  ],

  fullStack: {
    frontend: ["React", "Next.js", "Tailwind CSS", "HTML", "CSS"],

    backend: ["FastAPI", "Node.js", "REST APIs", "Express.js"],

    databases: ["PostgreSQL", "SQL", "SQLAlchemy"],
  },

  threeD: ["Three.js", "React Three Fiber", "3D Modeling"],

  toolsAndInfrastructure: ["Git", "GitHub", "Linux", "AWS", "OAuth"],

  blockchain: [
    "Smart Contracts",
    "Ethereum",
    "ethers.js",
    "Chainlink",
    "Solana",
    "XDC",
  ],
} as const;

export const EXPERIENCE = [
  {
    role: "Assistant Manager",
    company: "JSW Steel",
    employmentType: "Full-time",
    startDate: "Jul 2024",
    endDate: "Present",
    location: "Vijayanagara, Karnataka, India",
    workplaceType: "On-site",
    logo: "/logo/jsw.png",
  },
] as const;

export const EDUCATION = [
  {
    institution: "Sri Krishna College of Engineering and Technology",
    logo: "/logo/skcet.png",
    degree: "Bachelor of Engineering",
    fieldOfStudy: "Mechanical Engineering",
    startYear: 2020,
    endYear: 2024,
    CGPA: 8.14,
  },
] as const;

export const ABOUT_STORY = {
  systems: "Mechanical engineering taught me to see the whole system.",
  practice: `${EXPERIENCE[0].role} at ${EXPERIENCE[0].company} keeps my ideas grounded in real work.`,
  products: "I build useful AI products, from first screen to deployment.",
} as const;

export const ABOUT_FOCUS = "MECHANICAL ROOTS  ·  SOFTWARE FRONTIERS";

export const PROJECTS = [
  {
    name: "Health Copilot",
    startDate: "Aug 2026",
    endDate: "Sep 2026",
    url: "https://health-copilot-rouge.vercel.app",
    git: "https://github.com/monishwarmc/health_copilot",
    description: "Health and fitness RAG-based AI assistant",
  },

  {
    name: "LinkBin - Hackathon Winner",
    startDate: "May 2023",
    endDate: "Jun 2023",
    url: "https://link-bin-pi.vercel.app",
    git: "https://github.com/monishwarmc/LinkBin.git",
    devpost: "https://devpost.com/software/linkbin",
    description:
      "LinkBin is an innovative waste management solution that leverages IoT devices, blockchain technology, and smart contracts to revolutionize the way we manage and recycle waste.",
  },
  {
    name: "Rubik's Cube",
    startDate: "Aug 2026",
    endDate: "Aug 2026",
    url: "https://rubik-s-cube-one.vercel.app",
    git: "https://github.com/monishwarmc/Rubik-s-cube",
    description: "3D interactive Rubik's Cube",
  },

  {
    name: "Signature ID",
    startDate: "Feb 2024",
    endDate: "Feb 2024",
    url: "https://signature-id-q69x.vercel.app",
    git: "https://github.com/monishwarmc/SignatureID",
    description:
      "Self-sovereign identity-based dApp built on XDC, which manages personal IDs decentrally using blockchain technology.",
  },

  {
    name: "Actor Classifier",
    startDate: "Jul 2026",
    endDate: "Jul 2026",
    url: "https://monishwarmc.github.io/Actor-classifier/",
    git: "https://github.com/monishwarmc/Actor-classifier",
    description:
      "A deep learning project for classifying Tamil movie actors from images using PyTorch and trained on a ConvNeXt Base model.",
  },
  {
    name: "Machine Learning Projects",
    startDate: "Jun 2026",
    endDate: "Jul 2026",
    url: "https://monishwarmc.github.io/ML-projects",
    git: "https://github.com/monishwarmc/ML-projects",
    description: "A collection of basic machine learning projects",
  },
] as const;

export const CERTIFICATIONS = [
  {
    name: "LLM Fundamentals",
    issuer: "Hugging Face",
    logo: "/logo/hf.png",
    issued: "Jul 2026",
    link: "https://cdn-uploads.huggingface.co/production/uploads/noauth/1fJ-c29YVl-phRMyy7KOU.webp",
    img: "/cert/0.webp",
  },

  {
    name: "Unsupervised Learning, Recommenders, Reinforcement Learning",
    issuer: "DeepLearning.AI",
    logo: "/logo/dl.png",
    issued: "Jun 2026",
    link: "https://www.coursera.org/account/accomplishments/verify/1N71VHUQ5W8G",
    img: "/cert/1.jpg",
  },

  {
    name: "Advanced Machine Learning Algorithms",
    issuer: "DeepLearning.AI",
    logo: "/logo/dl.png",
    issued: "Jun 2026",
    link: "https://www.coursera.org/account/accomplishments/verify/3AAQTTE3LOE9",
    img: "/cert/2.jpg",
  },

  {
    name: "Supervised Machine Learning: Regression and Classification",
    issuer: "DeepLearning.AI",
    logo: "/logo/dl.png",
    issued: "Jun 2026",
    link: "https://www.coursera.org/account/accomplishments/records/4EAOVTAF2UAF",
    img: "/cert/3.jpg",
  },

  {
    name: "AWS Academy Cloud Foundations",
    issuer: "Amazon Web Services (AWS)",
    logo: "/logo/aws.png",
    issued: "Jul 2023",
    link: "https://www.credly.com/badges/a68da050-2966-4c65-b8b9-8dcbca4a62c0/public_url",
    img: "/cert/4.png",
  },

  {
    name: "SpringBoot & PostgreSQL",
    issuer: "Amigoscode",
    logo: "/logo/amigos.png",
    issued: "Jun 2023",
    link: "/cert/amigoscode.png",
    img: "/cert/amigoscode.png",
  },

  {
    name: "Advanced React",
    issuer: "Meta",
    logo: "/logo/meta.png",
    issued: "May 2023",
    link: "https://coursera.org/share/18aa55d5bf1435947f7460a3fe6f60a1",
    img: "/cert/6.jpg",
  },

  {
    name: "React Basics",
    issuer: "Meta",
    logo: "/logo/meta.png",
    issued: "Apr 2023",
    link: "https://coursera.org/share/554b3c80f09870c7d7c4d0be19aaa78c",
    img: "/cert/7.jpg",
  },

  {
    name: "HTML and CSS in Depth",
    issuer: "Meta",
    logo: "/logo/meta.png",
    issued: "Feb 2023",
    link: "https://coursera.org/share/37ae1944c369957525dce1946564a8ba",
    img: "/cert/8.jpg",
  },

  {
    name: "Back-End Development",
    issuer: "Meta",
    logo: "/logo/meta.png",
    issued: "Feb 2023",
    link: "https://coursera.org/share/62f11a0546c5258e129dce9bec106335",
    img: "/cert/9.jpg",
  },

  {
    name: "Front-End Development",
    issuer: "Meta",
    logo: "/logo/meta.png",
    issued: "Feb 2023",
    link: "https://coursera.org/share/719cbec3dcae816eac23d3ff9fedf292",
    img: "/cert/10.jpg",
  },

  {
    name: "Version Control",
    issuer: "Meta",
    logo: "/logo/meta.png",
    issued: "Jan 2023",
    link: "https://coursera.org/share/97dfe71648134572c09c941879f497c5",
    img: "/cert/11.jpg",
  },

  {
    name: "Programming with JavaScript",
    issuer: "Meta",
    logo: "/logo/meta.png",
    issued: "Feb 2023",
    link: "https://coursera.org/share/c5db4b3c07f581b3912eb31acf86077f",
    img: "/cert/12.jpg",
  },

  {
    name: "Solana PROOF : NFT Certification",
    issuer: "Meatacrafters",
    logo: "/logo/metacrafters.png",
    issued: "Mar 2023",
    link: "https://solscan.io/token/3ai6AGspfvY9wuhBdXwLrrSemYvc26QioQ1oUm9fruN1",
    img: "/cert/13.png",
  },

  {
    name: "Solana Proof - EVM Course Certification",
    issuer: "Meatacrafters",
    logo: "/logo/metacrafters.png",
    issued: "Feb 2023",
    link: "https://solscan.io/token/8iRffnw1JDK6M4Tu1ZEZsaxceWYsutdZHEX6Rt4p7oZ5",
    img: "/cert/14.png",
  },

  {
    name: "XDC Workshop - Advanced Concepts Certificate",
    issuer: "Codedamn",
    logo: "/logo/codedamn.png",
    issued: "Aug 2022",
    link: "https://codedamn.com/certificate/verify/b63c4e5040258e4dd7711d73b115dfdb03591aa2",
    img: "/cert/15.jpg",
  },

  {
    name: "XDC Workshop - Fundamental Concepts Certificate",
    issuer: "Codedamn",
    logo: "/logo/codedamn.png",
    issued: "Aug 2022",
    link: "https://codedamn.com/certificate/verify/b432784a89e1d981bb36614ff3f928fe95b5ae96",
    img: "/cert/16.jpg",
  },
] as const;

export const LANGUAGES = [
  {
    name: "English",
    proficiency: "Full professional proficiency",
  },
  {
    name: "Hindi",
    proficiency: "Limited working proficiency",
  },
  {
    name: "Tamil",
    proficiency: "Native or bilingual proficiency",
  },
  {
    name: "Telugu",
    proficiency: "Professional working proficiency",
  },
] as const;

export const PORTRAIT = "/monishwar.webp";
export const CHANNELS = [
  ["Email", "mailto:" + CONTACT.email, "gmail", "#ec6054"],
  ["LinkedIn", CONTACT.linkedin, "linkedin", "#197bd3"],
  ["GitHub", CONTACT.github, "github", "#47445e"],
  ["WhatsApp", CONTACT.whatsapp, "whatsapp", "#16ac75"],
  [
    "Phone",
    "tel:" + CONTACT.mobile.replace(/[^+0-9]/g, ""),
    "phone",
    "#22b98e",
  ],
] as const;
export const STATION_NAMES = {
  fountain: "Island fountain",
  about: "About me",
  contact: "Contact",
  portal: "Education",
  experience: "Experience",
  projects: "Project Theater",
  certificates: "Certificate museum",
  skillTree: "Skill Tree",
};
export const CHAPTERS = [
  {
    id: "portal",
    year: EDUCATION[0].startYear + " — " + EDUCATION[0].endYear,
    title: "SKCET",
    sub: EDUCATION[0].fieldOfStudy,
    picture: "/posters/CampusTour.jpg",
    logo: EDUCATION[0].logo,
    color: "#c4acff",
    detail:
      EDUCATION[0].degree +
      " · " +
      EDUCATION[0].fieldOfStudy +
      " · CGPA " +
      EDUCATION[0].CGPA,
    story: ABOUT_STORY.systems,
  },
  {
    id: "experience",
    year: EXPERIENCE[0].startDate + " — " + EXPERIENCE[0].endDate,
    title: EXPERIENCE[0].company,
    sub: EXPERIENCE[0].role,
    picture: "/posters/plant.jpg",
    logo: EXPERIENCE[0].logo,
    color: "#ffc16b",
    detail: EXPERIENCE[0].role + " · " + EXPERIENCE[0].location,
    story:
      "I work in the coke oven department at Vijayanagara. Working with mechanical systems shapes how I approach reliability in software.",
  },
] as const;
export const RADIO = {
  track: "/audio/afterglow.mp3",
  title: "Afterglow",
};

export const NARRATION = {
  welcome: "Hey, I’m Monishwar. Where would you like to start?",
  intro:
    "Hi, I’m Monishwar M C. I studied mechanical engineering and joined JSW Steel as an Assistant Manager. I also build web applications and AI tools. Would you like to see my projects?",
  contact:
    "You can reach me by email or find me on LinkedIn.",
  skills:
    "I work with Python, PyTorch, FastAPI, React and TypeScript. Pick a fruit on my tree to explore a skill. Which one interests you?",
  education:
    "I studied Mechanical Engineering at Sri Krishna College of Engineering and Technology from 2020 to 2024. My CGPA was 8.14.",
  experience:
    "I joined JSW Steel in July 2024. I work as an Assistant Manager in the coke oven department at Vijayanagara. Working with mechanical systems shaped how I think about solving software problems.",
  certificates:
    "I studied machine learning with DeepLearning.AI and language models with Hugging Face. Select a framed certificate to take a closer look.",
  hello:
    "Hey, I’m Monishwar! Would you like to see my projects or hear about my background?",
  thanks: "You’re welcome! Feel free to explore or ask me another question.",
  projects:
    "I built Health Copilot for health and fitness. LinkBin was my hackathon-winning project. You can also try my interactive Rubik’s Cube. Which one would you like to see?",
  overview:
    "Hi, I’m Monishwar M C. I build full-stack applications and AI tools. Start at the Projects stage for my demos, explore the Skill Tree for my tools, and visit the timeline for my education and work at JSW Steel.",
  fountain:
    "The fountain is at the center of my island. I can walk you to the open path beside its basin. Ask me about any other exhibit, project, or part of my portfolio too.",
  "project-0":
    "I built Health Copilot to answer health and fitness questions. It uses retrieval-augmented generation, so the assistant can look up relevant information before composing an answer. Would you like to see LinkBin next?",
  "project-1":
    "LinkBin was my hackathon-winning project. I combined connected bins with blockchain records so people could track recycling activity. Want to try my 3D cube next?",
  "project-2":
    "I made this interactive Rubik’s Cube in React Three Fiber. You can rotate the view and turn individual faces. Try a move on the screen.",
  "project-3":
    "I built Signature ID on the XDC network to explore self-sovereign identity. The idea was to give people control over their own digital identity.",
  "project-4":
    "I trained a ConvNeXt Base model in PyTorch to classify images of Tamil actors. I wanted to see how a pretrained vision model could learn this specific task.",
  "project-5":
    "Here I collected my early machine learning experiments. These projects helped me practise the fundamentals before I started building full applications.",
} as const;
export const TREE_WORDS = ["SKILL", "TREE"];

// Interface labels, grouped by first use.
export const COPY = {
  seatView:"See seat", resetView:"Reset view", museum:"MUSEUM  OF  LEARNING", nextPhoto:"Next photo", orbitHint:"Drag to orbit · Scroll or pinch to zoom", roadside:"ISLAND GUIDE",
  uiLoadVoice: "Load my voice",
  uiWrongVoice: "Choose the matching Monishwar voice file.",
  uiVoiceReady: "Voice loaded for this tab. Press Replay to hear the answer.",

  uiEmotes: "Emotes",
  uiEmote: "Emote",
  uiJump: "Jump",
  uiOf: "of",
  uiClose: "Close",
  uiPrevious: "Previous",
  uiNext: "Next",
  uiToStepEscToClose: "← → to step · Esc to close",
  uiVerify: "Verify",
  uiN: "N",
  uiNe: "NE",
  uiE: "E",
  uiSe: "SE",
  uiS: "S",
  uiSw: "SW",
  uiW: "W",
  uiNw: "NW",
  uiCloseEmotes: "Close emotes",
  uiVolumeDown: "Volume down",
  uiUnmute: "Unmute",
  uiMute: "Mute",
  uiVolumeUp: "Volume up",
  uiAskMe: "Ask me",
  uiShip: "↗ Ship",
  uiEnterFullscreen: "Enter fullscreen",
  uiHowToPlay: "How to play",
  uiSettings: "Settings",
  uiExitView: "Exit view ×",
  uiLiveSite: "Live site ↗",
  uiGithub: "GitHub ↗",
  uiViewCertificate: "View certificate ↗",
  uiPrev: "‹ Prev",
  uiNext2: "Next ›",
  uiExitView2: "Exit view",
  uiDragToOrbitPinchToZoom: "DRAG TO ORBIT · PINCH TO ZOOM",
  uiDragToOrbitScrollToZoom: "DRAG TO ORBIT · SCROLL TO ZOOM",
  uiAbout: "About",
  uiProjects: "Project Theater",
  uiSkills: "Skills",
  uiExperience: "Experience",
  uiEducation: "Education",
  uiCertificates: "Certificates",
  uiContact: "Contact",
  uiInteractivePortfolio: "Interactive portfolio",
  uiIBringAiFullStackSoftware:
    "I bring AI, full-stack software, and immersive 3D worlds together.",
  uiPortfolioSections: "Portfolio sections",
  uiStepInside: "Step inside",
  uiTapAndExplore: "Tap and explore",
  uiWalkThroughThePortfolio: "Walk through the portfolio",
  uiEmail: "Email ↗",
  uiLinkedin: "LinkedIn ↗",
  uiMove: "move",
  uiAutoRun: "auto-run",
  uiSprint: "sprint",
  uiJump2: "jump",
  uiInspect: "inspect",
  uiEmotes2: "emotes",
  uiOrbit: "orbit",
  uiDrag: "Drag",
  uiSettings2: "settings",
  uiFiles: "files",
  uiOpeningTheManifest: "opening the manifest…",
  uiSlowestSoFar: "slowest so far:",
  uiPortraitWorksTooRotateForA:
    "Portrait works too. Rotate for a wider view of the world.",
  uiDismissOrientationTip: "Dismiss orientation tip",
  uiAutoRun2: "Auto-run",
  uiRun: "Run",
  uiControls: "Controls",
  uiCamera: "Camera",
  uiMove2: "Move",
  uiDisplay: "Display",
  uiKeys: "Keys",
  uiSession: "Session",
  uiAddAnotherKeyFirst: "Add another key first",
  uiRemoveThisKey: "Remove this key",
  uiPressAKey: "press a key…",
  uiSavedOnThisDevice: "Saved on this device",
  uiCloseSettings: "Close settings",
  uiLook: "Look",
  uiLookSensitivity: "Look sensitivity",
  uiInvertLookVertical: "Invert look — vertical",
  uiInvertLookHorizontal: "Invert look — horizontal",
  uiFlipsTheOrbitDirectionAwayFrom:
    "Flips the orbit direction away from the OrbitControls default",
  uiTouchHud: "Touch HUD",
  uiLeftHandedLayout: "Left-handed layout",
  uiStickOnTheRightActionsOn: "Stick on the right, actions on the left",
  uiFloatingStick: "Floating stick",
  uiTheStickReSeatsWhereverYour: "The stick re-seats wherever your thumb lands",
  uiStickSize: "Stick size",
  uiHudOpacity: "HUD opacity",
  uiHapticFeedback: "Haptic feedback",
  uiShortBuzzOnHudPressesWhere: "Short buzz on HUD presses, where supported",
  uiAdvanced: "Advanced",
  uiSteeringCancelsAutoRun: "Steering cancels auto-run",
  uiOffTheStickSteersWhileAuto:
    "Off: the stick steers while auto-run keeps the pace",
  uiFullTiltRuns: "Full tilt runs",
  uiPushingTheStickToTheRim:
    "Pushing the stick to the rim runs without the button",
  uiShowKeyHints: "Show key hints",
  uiShowCompass: "Show compass",
  uiThirdPersonCamera: "Third-person camera",
  uiDistance: "Distance",
  uiShoulderHeight: "Shoulder height",
  uiFieldOfView: "Field of view",
  uiFollowSmoothing: "Follow smoothing",
  uiAvatar: "Avatar",
  uiWalkSpeed: "Walk speed",
  uiRunSpeed: "Run speed",
  uiJumpPower: "Jump power",
  uiTurnRate: "Turn rate",
  uiQuality: "Quality",
  uiRenderResolution: "Render resolution",
  uiLow: "Low",
  uiBalanced: "Balanced",
  uiHigh: "High",
  uiLowerThisFirstIfTheFrame:
    "Lower this first if the frame rate drops on a phone — it caps the pixel ratio rather than changing what is drawn.",
  uiFrameRateCap: "Frame rate cap",
  ui30Fps: "30 fps",
  ui60Fps: "60 fps",
  uiUncapped: "Uncapped",
  uiCappingTheFrameRateIsThe:
    "Capping the frame rate is the biggest lever on how hot a laptop gets — an uncapped canvas will render 120fps for a scene that looks the same at 60.",
  uiStarfieldBackground: "Starfield background",
  uiBrightness: "Brightness",
  uiGrassDensity: "Grass density",
  uiAudio: "Audio",
  uiMuteEverything: "Mute everything",
  uiVolume: "Volume",
  uiDrivesTheFountainAposSRunning:
    "Drives the fountain’s running water. Browsers keep audio silent until you interact with the page.",
  uiAnimations: "Animations",
  uiTheWheelHoldsTheEightQuick:
    "The wheel holds the eight quick ones. Everything else lives here.",
  uiTouchControls: "Touch controls",
  uiButtonSize: "Button size",
  uiKeyBindings: "Key bindings",
  uiTheseApplyWhenAKeyboardIs:
    "These apply when a keyboard is attached. Tap + then press a key; tap a key to remove it.",
  uiPressThenAnyKeyToAdd:
    "Press + then any key to add it. Click a key to remove it. Esc cancels.",
  uiThisSession: "This session",
  uiFullscreen: "Fullscreen",
  uiAlsoLocksAPhoneToLandscape:
    "Also locks a phone to landscape where the browser allows it",
  uiThisBrowserDoesNotExposeThe:
    "This browser does not expose the Fullscreen API — on iPhone, add the page to your home screen for a fullscreen window.",
  uiShowTheControlGuide: "Show the control guide",
  uiExitToOrbitView: "Exit to orbit view",
  uiResetAllSettings: "Reset all settings",
  uiFieldNotes01: "FIELD NOTES / 01",
  uiSkillTree: "Skill Tree",
  uiChooseABranchToFollowIts: "Choose a branch to follow its links",
  uiLinksOpenInANewTab:
    "Links open in a new tab. Press Esc or use the close button from the tree.",
  uiMyPortfolio: "My portfolio",
  uiDisclosure: "AI avatar of Monishwar · Synthetic voice. Questions may go to the configured AI providers.",
  uiVoiceGenerationPaused: "Voice generation paused.",
  uiTextReplyMonishwarSLiveVoice:
    "Text reply · Monishwar’s live voice is offline.",
  uiMicUnavailableTypeAQuestionInstead:
    "Mic unavailable. Type a question instead.",
  uiCheckMicAccessOrTypeA: "Check mic access or type a question.",
  uiMicUnavailableYouCanStillType: "Mic unavailable. You can still type.",
  uiThePathIsBlockedCloseTo: "The path is blocked. Close to move manually.",
  uiCouldnTReachTheServerTry: "Couldn’t reach the server. Try again.",
  uiAskMonishwar: "Ask Monishwar",
  uiOnMyWay: "On my way…",
  uiThinking: "Thinking…",
  uiListening: "Listening…",
  uiPreparingVoice: "Preparing voice…",
  uiSpeaking: "Speaking",
  uiExpand: "Expand",
  uiHide: "Hide",
  uiFollowMeILlShowYou: "Follow me. I’ll show you around.",
  uiPrev2: "Prev",
  uiWhoAreYou: "Who are you?",
  uiQuestion: "Question",
  uiAskMeAnything: "Ask me anything…",
  uiSend: "Send",
  uiCancel: "Cancel",
  uiMic: "Mic",
  uiStop: "Stop",
  uiReplay: "Replay",
  uiMonishwarAiVoice: "Monishwar · AI voice",
  uiMonishwarTourAudio: "Monishwar · tour audio",
  uiSendAfterISpeak: "Send after I speak",
  uiWave: "Wave",
  uiDance: "Dance",
  uiHype: "Hype",
  uiAgree: "Agree",
  uiFight: "Fight",
  uiCrouch: "Crouch",
  uiSalute: "Salute",
  uiStretch: "Stretch",
  uiSitOnSofa: "Sit on sofa",
  uiSitOnFloor: "Sit on floor",
  uiKneel: "Kneel",
  uiDisappointed: "Disappointed",
  uiDismiss: "Dismiss",
  uiPresent: "Present",
  uiNod: "Nod",
  uiClose2: "Close ×",
  uiNcs: "NCS",
  uiPauseMusic: "Pause music",
  uiPlayMusic: "Play music",
  uiRun2: "RUN",
  uiA: "A",
  uiD: "D",
  uiExplore: "Explore",
  uiUseTheLeftStick: "Use the left stick",
  uiWasdOrArrows: "WASD or arrows",
  uiLookAround: "Look around",
  uiSwipeTheRightSide: "Swipe the right side",
  uiDragToOrbit: "Drag to orbit",
  uiTapJump: "Tap Jump",
  uiInteract: "Interact",
  uiTapTheNearbyPrompt: "Tap the nearby prompt",
  uiQuickStart: "Quick start",
  uiMonishwar3dPortfolio: "MONISHWAR / 3D PORTFOLIO",
  uiCloseTheTour: "Close the tour",
  uiWantMeToShowYouAround: "Want me to show you around?",
  uiAskMeAboutAProjectAnd:
    "Ask me about a project and I’ll take you to the Project Theater. Or explore at your own pace.",
  uiTalkToMe: "Talk to me",
  uiExploreFreely: "Explore freely",
  uiSkipThisNextTime: "Skip this next time",
  uiAboutMe: "About me",
  uiMechanical: "MECHANICAL",
  uiAiSoftware: "AI + SOFTWARE",
  uiKrishnagiriIndia: "KRISHNAGIRI / INDIA",
  uiCertificateGallery: "Certificate museum",
  uiTheCollection: "THE COLLECTION",
  ui17Works20232026: "17 WORKS / 2023 – 2026",
  uiPrev3: "‹  PREV",
  uiNext3: "NEXT  ›",
  uiOpen: "Open",
  uiStick: "Stick",
  uiWasd: "WASD",
  uiTap: "Tap",
  uiWheel: "Wheel",
  uiUse: "Use",
  uiOpenQuickStart: "OPEN QUICK START",
  uiOpenSite: "Open site ↗",
  uiInspect2: "Inspect",
  uiVisitSite: "visit site",
  uiSource: "source",
  uiDevpost: "devpost",
  uiProjects2: "PROJECT THEATER",
  uiBrowse: "Browse",
  uiLanguages: "Languages",
  uiAiMl: "AI & ML",
  uiWeb3d: "WEB + 3D",
  uiTools: "TOOLS",
  uiBlockchain: "BLOCKCHAIN",
  uiArrowup: "ArrowUp",
  uiArrowdown: "ArrowDown",
  uiArrowleft: "ArrowLeft",
  uiArrowright: "ArrowRight",
  uiShift: "Shift",
  uiEscape: "Escape",
  uiMoveForward: "Move forward",
  uiMoveBack: "Move back",
  uiMoveLeft: "Move left",
  uiMoveRight: "Move right",
  uiSprintHold: "Sprint (hold)",
  uiOpenStation: "Open station",
  uiEmoteWheel: "Emote wheel",
  uiLeaveExploreMode: "Leave explore mode",
} as const;
