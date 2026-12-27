import type { ProblemStatement } from './trackData'

// Problem statements supplied by the organisers.
export const problemStatements: Record<string, ProblemStatement[]> = {
  "accessibility": [
    {
      "id": "PS 1.1",
      "title": "Accessible Public Transport and Pedestrian Navigation",
      "category": "Software",
      "background": "People with disabilities often face difficulties planning journeys because conventional navigation systems focus on the shortest or fastest route. They may not indicate whether footpaths, crossings, transport facilities and entrances are accessible.\n\nAccessibility information can also become outdated when lifts stop working, ramps are blocked or footpaths are damaged.",
      "description": "Develop a navigation platform that helps people with different accessibility needs plan journeys through pedestrian networks and public transport systems.\n\nThe system should consider features and barriers such as ramps, surface conditions, tactile pathways, crossings, entrances, transport facilities and temporary obstructions. It should use available information and user reports to recommend routes suited to individual requirements.\n\nThe platform should explain the factors considered in its recommendations and indicate when information is incomplete or outdated."
    },
    {
      "id": "PS 1.2",
      "title": "Inclusive Navigation and Communication Assistant",
      "category": "Software",
      "background": "People with visual or hearing disabilities can face barriers while navigating unfamiliar environments and communicating with others.\n\nIndividuals with visual impairment may struggle to identify obstacles and navigate indoor spaces. People who are deaf or hard of hearing may find it difficult to understand spoken information or communicate with people unfamiliar with sign language.",
      "description": "Develop an accessible assistant that supports navigation and communication according to the user’s needs.\n\nFor navigation, the solution may use a smartphone camera to identify obstacles and features such as doors, stairs, lifts and pathways. It should communicate relevant information through accessible outputs.\n\nFor communication, the system should support features such as speech-to-text and text-to-speech. Participants may also explore Indian Sign Language and regional language support.\n\nThe solution should consider background noise, lighting, moving obstacles, privacy, response time and the consequences of incorrect guidance."
    },
    {
      "id": "PS 1.3",
      "title": "Bidirectional Indian Sign Language Communication",
      "category": "Software",
      "background": "Indian Sign Language users may encounter communication barriers when interacting with people who do not understand sign language. Existing tools may support only one direction of communication.\n\nRecognizing sign language is challenging because meaning can depend on hand movements, facial expressions and context rather than isolated gestures alone.",
      "description": "Develop a two-way communication system that helps bridge conversations between Indian Sign Language users and people who communicate through speech.\n\nThe solution should explore how sign-language input can be interpreted and presented as text or speech. It should also provide an accessible way for the sign-language user to receive the other person’s response.\n\nParticipants may focus on a defined vocabulary or setting. They should explain what the system can recognize, how uncertain input is handled and how performance is evaluated."
    },
    {
      "id": "PS 1.4",
      "title": "Accessibility Assessment for Digital Platforms",
      "category": "Software",
      "background": "Many websites and digital applications remain difficult to use for people with disabilities because of barriers such as poor colour contrast, inaccessible forms, missing image descriptions and limited keyboard support.\n\nDevelopers may not be aware of these issues or know how to prioritize and fix them.",
      "description": "Develop a platform that helps website owners and developers identify accessibility barriers in digital interfaces.\n\nThe platform should examine a website or interface and produce a clear report of identified issues. Where possible, it should show the affected element, explain the issue and suggest an improvement aligned with recognized accessibility guidelines.\n\nThe solution may help teams prioritize findings, track changes and reassess pages. Participants should distinguish automated checks from issues that require human testing."
    }
  ],
  "fintech": [
    {
      "id": "PS 2.1",
      "title": "Alternative Credit Assessment for First-Time Borrowers",
      "category": "Software",
      "background": "Students, freelancers, self-employed workers and first-time borrowers may have limited access to credit because they do not have a traditional borrowing history.\n\nLenders need reliable information to assess financial risk, while applicants need an opportunity to demonstrate creditworthiness without an established credit score.",
      "description": "Develop a credit assessment platform that explores alternative financial indicators for people with limited or no traditional credit history.\n\nWith the user’s consent, the platform may consider income consistency, savings patterns, recurring expenses and available repayment behaviour. It should provide an understandable assessment and explain the factors that influenced the result.\n\nParticipants should consider incomplete records, financial data privacy and potentially unfair outcomes. Teams may use synthetic or appropriately authorized datasets."
    },
    {
      "id": "PS 2.2",
      "title": "Prevention of Socially Engineered Digital Payment Fraud",
      "category": "Software",
      "background": "Fraudsters can manipulate users into authorizing payments by impersonating trusted individuals or organizations. Because the legitimate account holder approves the payment, it may appear normal to conventional fraud detection systems.\n\nUsers need timely information that helps them recognize potentially manipulated payments before money is transferred.",
      "description": "Develop a system that identifies signs that a user may be deceived or pressured into making a digital payment.\n\nThe solution may analyse unusual transaction amounts, first-time beneficiaries, changes in payment behaviour and other available context. When a situation appears suspicious, it should provide an understandable warning before authorization.\n\nParticipants may explore a confirmation step, a short pause or an optional trusted-person alert. The system should consider privacy, false alerts and disruption to legitimate payments."
    },
    {
      "id": "PS 2.3",
      "title": "Hidden Financial Fraud Pattern Detection",
      "category": "Software",
      "background": "Financial fraud patterns change over time and may not match previously known rules. Suspicious behaviour can emerge across several transactions even when individual transactions appear ordinary.\n\nSystems that rely only on fixed rules may miss unfamiliar patterns or generate excessive alerts for legitimate activity.",
      "description": "Develop a system that analyses transaction data to identify unusual activity and potentially hidden fraud patterns.\n\nThe solution should identify activity that differs from an established representation of normal behaviour and explain why transactions or patterns were flagged.\n\nParticipants may consider transaction amounts, timing, frequency, account behaviour or relationships between transactions. The system should support human investigation while accounting for false positives and data privacy."
    },
    {
      "id": "PS 2.4",
      "title": "Cash Flow and Compliance Management for Small Businesses",
      "category": "Software",
      "background": "Small businesses often manage invoices, expenses, payments and compliance documents across notebooks, spreadsheets and multiple applications. Scattered information makes it difficult to understand cash flow and prepare for regulatory obligations.\n\nBusinesses may also struggle to track deadlines, identify missing documents and anticipate gaps between incoming and outgoing payments.",
      "description": "Develop a platform that helps small businesses organize financial information, monitor cash flow and prepare for compliance-related activities.\n\nThe system should bring together invoices, expenses, expected payments and relevant documents. It should help owners understand upcoming inflows and outflows, identify possible cash shortages and track pending payments.\n\nThe platform should also help users organize applicable compliance records, identify missing information and receive deadline reminders. Participants may explore documentation guidance and ways to share organized records with an accountant."
    },
    {
      "id": "PS 2.5",
      "title": "Incentive, Not Prediction",
      "category": "Software",
      "background": "Financial service providers often target incentives at users who are most likely to take a desired action. However, some of those users may have taken the action even without an incentive.\n\nA limited incentive budget is more useful when directed toward users whose behaviour is likely to change because of the intervention. This requires estimating incremental impact rather than predicting an outcome alone.",
      "description": "Develop an uplift-aware targeting system that allocates a fixed financial incentive budget based on the estimated incremental effect of the intervention.\n\nThe solution should compare an ordinary response-prediction baseline with at least two uplift-modelling approaches. It should rank users by expected incremental response and show how the proposed allocation changes as the budget changes.\n\nTeams may use a suitable public uplift benchmark or construct a clearly documented simulation with a randomized incentive and known simulated effects. The evaluation should use a held-out cohort and report policy value alongside uplift ranking and calibration metrics.\n\nThe platform should explain why some users would not be targeted and allow organizers to examine outcomes for relevant user groups. Participants should avoid using information that would not be available at targeting time and distinguish observed outcomes from estimated causal effects."
    }
  ],
  "edtech": [
    {
      "id": "PS 3.1",
      "title": "Offline Regional-Language Learning Ecosystem",
      "category": "Software",
      "background": "Students in rural and low-connectivity areas may struggle to access consistent digital learning resources. Many platforms require stable internet access and may not provide content in the learner’s preferred language.\n\nSTEM subjects can be especially challenging when technical terms, diagrams and explanations are unavailable in a familiar language.",
      "description": "Develop an offline-friendly learning platform that provides interactive educational content in regional languages.\n\nThe platform should allow learners to access lessons, activities and assessments with limited connectivity. It should save progress locally and synchronize information when connectivity becomes available.\n\nParticipants should explore how STEM lessons, textbook passages and diagrams can be presented in regional languages while preserving technical meaning. The solution may include narration, captions or simplified explanations."
    },
    {
      "id": "PS 3.2",
      "title": "Learning Misconception Detection and Personalized Support",
      "category": "Software",
      "background": "Many digital learning platforms indicate whether an answer is correct or incorrect without identifying the misunderstanding behind a student’s mistake.\n\nStudents may continue to struggle when foundational misconceptions remain unaddressed, while teachers may find it difficult to identify which learners need support.",
      "description": "Develop a system that analyses student responses to identify possible misconceptions and provide personalized learning support.\n\nThe platform should help learners understand where their reasoning may have gone wrong and provide suitable explanations or practice questions. It should also give teachers a view of recurring learning difficulties.\n\nThe system should account for uncertainty because an incorrect answer can have multiple causes. Teams may also consider regional language and low-bandwidth support."
    },
    {
      "id": "PS 3.3",
      "title": "Self-Evolving Virtual Laboratory for Unavailable Scientific Equipment",
      "category": "Software",
      "background": "Many schools and colleges lack access to scientific equipment because it is expensive, limited in quantity or unavailable outside scheduled laboratory sessions.\n\nSimple simulations may not represent the uncertainty, physical constraints and equipment failures encountered in a real laboratory.",
      "description": "Develop an AI-powered virtual laboratory that simulates scientific experiments using scientific models, digital twins and available real-world experimental data.\n\nThe platform should allow students to interact with virtual equipment, change inputs and observe outcomes. It should respond to student actions, identify potentially incorrect procedures and provide feedback.\n\nParticipants should explore measurement uncertainty, equipment failure and physical limitations. Teams should explain their simulation assumptions and distinguish simulated outcomes from actual experimental observations."
    },
    {
      "id": "PS 3.4",
      "title": "Chronology Guard",
      "category": "Software",
      "background": "Knowledge-tracing models predict how learners may perform on future educational activities. However, evaluation methods can overstate their usefulness if training data contains interactions that occurred after the test moment.\n\nA single pooled performance score can also hide systematic errors affecting particular classes or assignments. Teachers need to understand both how a model was evaluated and where its predictions are poorly calibrated.",
      "description": "Develop an evaluation and calibration platform for knowledge-tracing models using a public dataset.\n\nThe solution should train at least two suitable models and compare a random learner split with a global chronological cutoff. Both protocols should score the same post-cutoff test interactions. Teams should include an amount-matched control to help distinguish the effect of future-data access from differences in training-data quantity.\n\nThe platform should report AUC, Brier score and calibration results for individual classes or assignments, rather than relying only on a pooled score. It should also explore a recalibration method and evaluate whether it reduces group-level error on held-out classes without unacceptable degradation in overall performance.\n\nA dashboard should communicate the comparison, calibration gaps and limitations. Participants should treat any measured inflation as a result to establish through their experiment rather than assuming a predetermined value."
    }
  ],
  "envitech": [
    {
      "id": "PS 4.1",
      "title": "Environmental Violation Detection and Reporting",
      "category": "Software",
      "background": "Illegal waste dumping, overflowing garbage and unauthorized waste disposal can remain unresolved when reporting and monitoring are fragmented.\n\nAuthorities may find it difficult to identify affected locations, recognize repeated complaints and track whether action has been taken.",
      "description": "Develop a platform that helps residents report suspected environmental violations and enables responsible organizations to review and track them.\n\nUsers should be able to submit photographs, locations and descriptions. The system may use image analysis to suggest the type of issue and display reports on a map or dashboard.\n\nThe platform should help reviewers identify possible duplicates, prioritize cases and update their status. Participants should account for unclear images, inaccurate locations and the need for human verification."
    },
    {
      "id": "PS 4.2",
      "title": "Industrial Carbon Emission Attribution Engine",
      "category": "Software",
      "background": "Industries may know their overall energy consumption or carbon footprint but may not know which processes, machines or production batches contribute most to emissions.\n\nThis makes it difficult to identify effective improvements and assess their potential impact on production.",
      "description": "Develop a system that traces estimated carbon emissions across industrial processes, machines and production batches.\n\nThe platform should use available IoT readings, energy-consumption records and material-flow information to estimate the contribution of different activities. It should present a clear breakdown and identify operations associated with higher emissions.\n\nThe system should recommend possible operational changes while considering productivity. Participants should show their calculation assumptions and distinguish measurements from estimates."
    },
    {
      "id": "PS 4.3",
      "title": "Predictive Environmental Collapse Intelligence System",
      "category": "Software",
      "background": "Environmental degradation can develop gradually through declining groundwater levels, vegetation loss, soil degradation or increasing pollution.\n\nInformation is often scattered across sources, and some locations have limited or outdated data. This can make emerging risks difficult to recognize before their effects become severe.",
      "description": "Develop a system that analyses environmental indicators to identify areas that may be at risk of severe degradation.\n\nParticipants should choose a defined environmental issue and geographic context. The platform should combine available historical and current data to display trends, identify areas of concern and explain the factors contributing to its assessment.\n\nThe solution may use maps, charts or alerts and suggest areas for further investigation. It should communicate uncertainty and data gaps."
    },
    {
      "id": "PS 4.4",
      "title": "Street-Level Heat Safety for Outdoor Workers",
      "category": "Software",
      "background": "Outdoor workers may be exposed to high temperatures for long periods. Heat conditions can vary across streets because of differences in shade, surface materials, traffic and surrounding buildings.\n\nGeneral weather information may not reflect these local differences or help workers consider where to rest or which route to take.",
      "description": "Develop a system that helps outdoor workers and organizers understand local heat conditions and plan safer activity.\n\nThe solution should use available temperature, humidity, shade and built-environment information to estimate heat exposure across selected areas. It should help users identify potentially cooler routes or shaded rest locations.\n\nParticipants may explore activity and rest suggestions based on user-provided information. The platform should identify estimated or missing information and should not present its guidance as a medical assessment."
    },
    {
      "id": "PS 4.5",
      "title": "Surface Air Quality Estimation and Formaldehyde Hotspot Identification",
      "category": "Software",
      "background": "Ground-based air-quality monitoring stations are not available in every part of India. Areas with limited monitoring may lack information about local air-quality conditions.\n\nSatellite observations provide wider coverage but do not directly measure the air people breathe at ground level. Elevated formaldehyde observations can help researchers investigate atmospheric pollution patterns, but a hotspot alone does not establish its cause.",
      "description": "Develop a system that combines satellite observations, available ground-based measurements and weather data to estimate surface air quality and identify formaldehyde hotspots in selected areas of India.\n\nParticipants may use AI or machine learning to estimate surface pollutant concentrations or AQI where ground monitoring is limited. The system should present spatial maps and distinguish measured values from model estimates.\n\nThe platform should allow users to examine elevated formaldehyde observations alongside available fire or other environmental data. Teams should explain their sources, evaluate estimates against available measurements and communicate uncertainty."
    }
  ],
  "infrastructure": [
    {
      "id": "PS 5.1",
      "title": "Predictive Urban Drainage Failure and Maintenance",
      "category": "Software",
      "background": "Blocked or poorly maintained stormwater drains can contribute to waterlogging during heavy rainfall. Authorities may not have enough resources to inspect every drain section before a rain event.\n\nDrainage capacity, flooding history, blockage reports and maintenance information may be stored separately.",
      "description": "Develop a geospatial platform that identifies drainage sections that may be vulnerable during heavy rainfall.\n\nThe system should bring together available rainfall, elevation, drainage capacity, waterlogging, maintenance and blockage information. It should explain why locations are flagged and help authorities prioritize inspections and maintenance.\n\nParticipants should consider incomplete records, changing conditions and the need for on-site verification."
    },
    {
      "id": "PS 5.2",
      "title": "Crowdsourced Infrastructure Monitoring and Maintenance",
      "category": "Software",
      "background": "Potholes, road damage and other infrastructure defects can remain unresolved when reports are scattered and authorities cannot inspect every location regularly.\n\nDuplicate complaints, inaccurate locations and unclear evidence can make it difficult to assess severity and prioritize repairs.",
      "description": "Develop a platform that uses citizen reports and available imagery to identify, map and prioritize infrastructure defects.\n\nUsers should be able to report defects using photographs, locations and descriptions. The system may use image analysis to identify potholes, cracks and other visible issues.\n\nThe platform should help reviewers group possible duplicate reports, assess severity and track issues through verification and repair. It should account for inaccurate data and retain human review."
    },
    {
      "id": "PS 5.3",
      "title": "Underground Utility Mapping and Excavation Risk Prediction",
      "category": "Software",
      "background": "Water pipelines, electrical cables and communication networks may not always be accurately documented or visible to excavation teams.\n\nExcavation without reliable information can damage utilities, interrupt services and create safety risks. Historical records and survey data may be incomplete or inconsistent.",
      "description": "Develop a geospatial platform that helps planners understand where underground utilities may be located and identify excavation areas requiring further investigation.\n\nThe platform should combine available utility records, maps, survey data and previous excavation information. It should display estimated utility locations and flag proposed work areas that may intersect with them.\n\nThe system should show source reliability, communicate uncertainty and support verification by qualified personnel before excavation."
    },
    {
      "id": "PS 5.4",
      "title": "Land Record Intelligence and Ownership Clarity",
      "category": "Software",
      "background": "Many families, particularly farming households, face difficulties because land records are outdated, incomplete or difficult to understand.\n\nOwnership may remain recorded under a deceased family member, transfers may not have been formally registered, or boundary information may be inconsistent. These issues can affect inheritance, property sales and access to loans.",
      "description": "Develop a platform that helps users understand their property documents and identify potential inconsistencies.\n\nThe platform should allow users to upload land-related documents and present relevant information clearly. It should help identify possible differences in owner names, incomplete transfers or conflicting boundary information.\n\nThe solution should guide users through possible next steps, including gathering documents for an ownership update or mutation. It should protect sensitive documents and communicate the limits of its findings. Ownership decisions and official record changes must remain with authorized government departments and courts."
    },
    {
      "id": "PS 5.5",
      "title": "Affordable AI-Based Quality Inspection for Small Manufacturers",
      "category": "Software / Hardware",
      "background": "Small manufacturing units often rely on manual visual inspection to identify scratches, cracks, missing components and other defects.\n\nManual inspection can be time-consuming and inconsistent, while commercial machine-vision systems may be expensive or difficult for smaller manufacturers to adopt.",
      "description": "Develop an affordable, AI-assisted inspection system that helps small manufacturers identify visible product defects and maintain quality records.\n\nThe solution should capture or accept product images and analyse them for defects relevant to a selected product. It should help inspectors distinguish between items that appear acceptable, items with possible defects and cases needing manual review.\n\nThe platform should maintain inspection records and generate batch-wise reports. Participants should consider lighting, camera position, product variation, missed defects and false alerts."
    }
  ],
  "logistics": [
    {
      "id": "PS 6.1",
      "title": "Perishable Goods Risk and Redistribution",
      "category": "Software",
      "background": "Perishable goods can deteriorate during storage and transportation because of delays, unsuitable temperatures or poor storage conditions.\n\nBusinesses may not know which consignments are most at risk until the goods have already lost quality, leading to waste and financial loss.",
      "description": "Develop a decision-support system that identifies perishable consignments at risk of deterioration and suggests possible responses.\n\nThe platform should consider product type, remaining shelf life, storage temperature, shipment status and delivery delays. It should explain why a consignment has been flagged.\n\nParticipants may explore prioritizing delivery, finding alternative storage or redirecting goods. Recommendations should remain subject to review by logistics personnel."
    },
    {
      "id": "PS 6.2",
      "title": "Supplier Risk Intelligence and Procurement Support",
      "category": "Software",
      "background": "Small and medium-sized manufacturers depend on suppliers for materials and components but may have limited information about supplier reliability.\n\nLate deliveries and unexpected disruptions can delay production. Procurement information may be scattered across invoices, spreadsheets and other records.",
      "description": "Develop a platform that helps businesses monitor supplier performance and identify potential procurement risks.\n\nThe system should organize available delivery history, lead times, order fulfilment and reported delays. It should highlight patterns that need attention and help users compare potential alternatives.\n\nThe platform should explain its assessments and account for missing or outdated information."
    },
    {
      "id": "PS 6.3",
      "title": "Pollution Forecasting and Cleaner Routes",
      "category": "Software",
      "background": "Air pollution can vary across neighbourhoods and change throughout the day. Commuters and delivery workers may travel through more polluted areas without knowing whether a lower-exposure route is available.\n\nConventional route-planning tools may focus on travel time or distance without showing estimated pollution exposure.",
      "description": "Develop a system that estimates or forecasts neighbourhood-level pollution and suggests routes that may reduce exposure.\n\nThe platform should combine available air-quality readings, traffic information and weather data. It should allow users to compare routes using estimated exposure, travel time and distance.\n\nParticipants should distinguish measured conditions from estimates and indicate when information is unavailable or uncertain."
    },
    {
      "id": "PS 6.4",
      "title": "Rural Freight Matching and Vehicle Optimization",
      "category": "Software",
      "background": "Farmers and small businesses in rural areas may struggle to find affordable transportation, while local transporters travel with unused vehicle capacity or make empty return journeys.\n\nLimited coordination can lead to high transport costs, delayed deliveries, produce spoilage and lost income for transporters.",
      "description": "Develop a platform that connects people who need to transport goods with available local vehicles.\n\nShippers should be able to provide locations, goods details and preferred transport times. Vehicle owners should be able to provide capacity, availability and planned routes.\n\nThe platform should suggest suitable matches and explore combining compatible shipments or finding return loads. It should provide transparent estimated charges and consider capacity, delivery times, cancellations and alternative vehicle allocation."
    },
    {
      "id": "PS 6.5",
      "title": "Can the Logs Support the Policy?",
      "category": "Software",
      "background": "Organizations may want to train an offline reinforcement-learning policy from historical delivery logs. However, a large log is not necessarily suitable for learning a better policy if it contains too little variation in actions or limited evidence about their outcomes.\n\nA policy trained on unsupported data may recommend actions that appear promising in offline evaluation but perform poorly when deployed.",
      "description": "Develop a pre-training audit that assesses whether delivery logs contain enough evidence to support offline reinforcement learning.\n\nTeams should create a synthetic last-mile delivery environment and generate logs using behaviour policies with different levels of action coverage. The audit should examine factors such as action–outcome relationships, behaviour support, overlap and effective sample size.\n\nThe solution should provide a reasoned pass or do not pass assessment before policy training. For logs that pass, teams should train an offline reinforcement-learning policy and compare it with a behaviour-cloning or logged-policy baseline.\n\nEvaluation should use hidden simulator rollouts that are not used for training or tuning. The dashboard should explain the audit decision, uncertainty and potential failure conditions. Participants should measure false certifications as well as false rejections."
    }
  ],
  "disaster-management": [
    {
      "id": "PS 7.1",
      "title": "Crowd Monitoring and Safe Evacuation",
      "category": "Software",
      "background": "Large public gatherings can become dangerous when crowd density increases near entrances, exits or narrow walkways.\n\nOrganizers may struggle to identify developing bottlenecks, while attendees may not know which routes are becoming congested during an emergency.",
      "description": "Develop a system that helps organizers and responders monitor crowd conditions and identify potentially dangerous congestion.\n\nThe solution may use authorized camera feeds, crowd counts, event layouts or simulated movement data to estimate density. It should highlight areas where congestion may be increasing and provide understandable alerts.\n\nThe platform should help responders consider possible evacuation routes. Participants should address privacy, incomplete coverage, inaccurate estimates and human oversight."
    },
    {
      "id": "PS 7.2",
      "title": "Intelligent Disaster Resource Allocation",
      "category": "Software",
      "background": "During disasters, response teams must distribute limited supplies, vehicles and personnel across multiple affected locations.\n\nRequests arrive from different sources and conditions can change quickly, making it difficult to prioritize needs and coordinate resources.",
      "description": "Develop a platform that helps response teams organize emergency requests and plan resource allocation.\n\nThe system should record affected locations, requests, available supplies and deployment status. It should help responders identify urgent or underserved locations.\n\nParticipants may explore recommendations based on urgency, availability, distance and affected population. Recommendations should be explainable and adjustable by authorized responders."
    },
    {
      "id": "PS 7.3",
      "title": "Multimodal Crisis Response and Evacuation Planning",
      "category": "Software",
      "background": "Large-scale emergencies require responders to understand flooding, population movement and road conditions simultaneously.\n\nNo single source provides a complete view, and routes can become inaccessible or congested as conditions change.",
      "description": "Develop a crisis-response platform that combines different sources of information to support coordinated evacuation planning.\n\nParticipants may use satellite-derived flood maps, anonymized population information, road networks and simulated crowd movement. The platform should identify affected areas and help responders compare evacuation routes.\n\nThe solution should consider possible congestion when multiple groups use the same route. It should communicate assumptions and uncertainty and allow responders to revise plans."
    },
    {
      "id": "PS 7.4",
      "title": "Secure Autonomous Search-and-Rescue Intelligence",
      "category": "Software",
      "background": "Search-and-rescue teams often work in hazardous environments with incomplete maps, damaged infrastructure and unreliable communication.\n\nGround and aerial robots may assist with searches, but coordinating multiple robots is difficult when battery capacity, communication and environmental information are limited.",
      "description": "Develop a distributed autonomous robotics simulation in which multiple unmanned ground and aerial robots coordinate to locate missing individuals in a disaster-affected environment.\n\nThe simulated robots should explore areas, share observations when communication is available and update search plans as they discover obstacles or new information. The platform should show searched areas, possible findings and robot status to human responders.\n\nParticipants should consider intermittent communication, limited battery capacity, incomplete maps and differences between ground and aerial movement. Automated findings should remain available for human review."
    }
  ],
  "defence": [
    {
      "id": "PS 8.1",
      "title": "Critical Infrastructure Threat Monitoring",
      "category": "Software",
      "background": "Security personnel responsible for critical facilities may need to monitor several surveillance feeds for extended periods.\n\nUnusual activity can be missed when operators face large amounts of visual information, while frequent false alerts can make important incidents harder to identify.",
      "description": "Develop a monitoring system that helps authorized personnel identify potentially unusual activity around critical infrastructure.\n\nThe solution may analyse authorized or simulated surveillance footage to detect events such as movement in a restricted area. It should provide enough context for a human operator to review an alert.\n\nParticipants should consider privacy, secure access, changing environmental conditions and false or missed alerts."
    },
    {
      "id": "PS 8.2",
      "title": "Satellite and Image-Based Critical Infrastructure Damage and Anomaly Assessment",
      "category": "Software",
      "background": "Critical infrastructure may be damaged or altered by disasters and other events. Assessing roads, bridges, buildings and surrounding terrain can be difficult when affected locations are remote, access is restricted or many sites require inspection.\n\nSatellite and ground-level imagery can help teams identify locations needing attention. However, cloud cover, seasonal changes, image resolution and incomplete visual coverage can make reliable assessment difficult.",
      "description": "Develop a geospatial platform that uses satellite, aerial or ground-level imagery to identify possible infrastructure damage and other significant changes.\n\nThe platform should allow users to compare historical and current imagery, highlight locations where visible changes may have occurred and organize findings for inspection. It should help users review the apparent nature and severity of damage and generate reports that support inspection prioritization.\n\nThe system should show the imagery and dates behind its findings and communicate uncertainty caused by cloud cover, seasonal variation, resolution or insufficient visual evidence. Findings should support review by qualified personnel and must not be presented as confirmed structural safety assessments."
    },
    {
      "id": "PS 8.3",
      "title": "Multi-Sensor Perimeter Intrusion Detection",
      "category": "Software",
      "background": "Remote perimeters can be difficult to monitor because of their size, environmental conditions and limited connectivity.\n\nA system using only one sensor may confuse wildlife, weather or other harmless activity with a potential intrusion, creating excessive alerts for operators.",
      "description": "Develop a system that combines multiple sensor sources to help authorized personnel identify potentially unauthorized movement.\n\nThe solution may use simulated or authorized thermal imagery and ground-sensor data. It should provide alerts with context explaining why an event was flagged.\n\nParticipants should consider incomplete coverage, weather, false alerts, secure access and human review."
    },
    {
      "id": "PS 8.4",
      "title": "Defence Communication Authenticity and Deepfake Detection",
      "category": "Software",
      "background": "Manipulated messages, synthetic voices and altered communications can undermine trust in sensitive information, particularly when recipients must make decisions quickly.\n\nReviewers need support in identifying material that warrants further verification without assuming automated detection can establish authenticity with certainty.",
      "description": "Develop a system that helps authorized users review a selected type of communication for possible signs of manipulation.\n\nThe platform should identify features or inconsistencies that warrant further review and present them in an understandable form. It should distinguish suspected issues from confirmed findings and support verification through authorized channels.\n\nTeams should use fictional or otherwise authorized test material and consider secure access, privacy and detection limitations."
    },
    {
      "id": "PS 8.5",
      "title": "Memory Provenance Firewall",
      "category": "Software",
      "background": "Document assistants that retain long-term memory can be affected by misleading or malicious content introduced through documents. An untrusted document may cause the assistant to store a false claim or follow an instruction that conflicts with trusted information.\n\nA useful defence must detect suspicious memory changes while allowing the assistant to continue performing legitimate tasks.",
      "description": "Develop a memory firewall for a document assistant that records the origin and trust context of stored memories and helps identify suspicious updates.\n\nThe system should maintain provenance information for each memory, detect potential conflicts, quarantine entries that require review and support repair or rollback of affected state. It should explain why an entry was flagged and allow legitimate information to remain usable.\n\nTeams should evaluate the defence using authorized, fictional test documents, including previously unseen and delayed test cases. The evaluation should report attack success, clean-task accuracy, false quarantine rate and latency.\n\nThe solution should demonstrate a balance between protecting memory and preserving useful assistant behaviour."
    }
  ],
  "sporttech": [
    {
      "id": "PS 9.1",
      "title": "Sports Technique Analysis and Feedback",
      "category": "Software",
      "background": "Beginner and amateur athletes may not have regular access to coaches who can observe their movements and provide feedback.\n\nVideo can help athletes review performance, but it can be difficult to interpret without guidance. Individual differences and recording conditions also make assessment challenging.",
      "description": "Develop a system that helps athletes and coaches review a selected sports movement using recorded video.\n\nThe platform may display body-position markers, highlight movement patterns or help users compare practice sessions. Participants should select a specific sport and movement and explain the basis for any feedback.\n\nThe solution should consider lighting, camera position, individual differences and the limits of automated analysis."
    },
    {
      "id": "PS 9.2",
      "title": "Match Video Analysis for Small Teams",
      "category": "Software",
      "background": "School, college and local sports teams may have ordinary match recordings but lack the specialized tracking systems used by professional teams.\n\nReviewing a complete match manually takes time, and coaches may find it difficult to identify patterns in movement, positioning and team shape.",
      "description": "Develop a solution that analyses ordinary match footage and presents understandable tactical insights for coaches and players.\n\nDepending on the chosen sport, participants may explore player movement, positioning, team shape, passing patterns or moments that need further review.\n\nTeams should account for shaky footage, obstructions and single-camera limitations. They should explain what their prototype can and cannot infer."
    },
    {
      "id": "PS 9.3",
      "title": "Exhaustion and Injury Risk Awareness",
      "category": "Software / Hardware",
      "background": "Athletes and people in physically demanding environments may continue activity without recognizing signs of fatigue or strain.\n\nMonitoring activity and environmental conditions can be difficult without specialized equipment or continuous professional supervision.",
      "description": "Develop a smartphone- or wearable-supported system that helps users monitor selected indicators associated with fatigue and physical strain.\n\nThe solution may use activity duration, movement patterns, ambient heat or heart-rate-related measurements. It should display information clearly and provide alerts when selected indicators suggest that the user should review their activity.\n\nParticipants should explain how alerts are generated and consider unreliable sensor data, individual differences and privacy. The system must communicate that its alerts do not diagnose a medical condition."
    },
    {
      "id": "PS 9.4",
      "title": "Injury Prevention and Recovery for Young Athletes",
      "category": "Software",
      "background": "Young athletes may train frequently without consistent support to monitor workload and recovery.\n\nPersistent soreness, insufficient rest or repeated discomfort may be difficult to recognize as patterns when training information is not recorded over time.",
      "description": "Develop a platform that helps young athletes and coaches track training workload, recovery and relevant observations.\n\nThe system should allow users to record activity type, duration, perceived effort, rest days and self-reported soreness or discomfort. It should display trends and highlight patterns that may deserve attention.\n\nThe platform should support privacy and age-appropriate access. Its output should encourage discussion with a coach or qualified health professional rather than make medical decisions."
    }
  ]
}
