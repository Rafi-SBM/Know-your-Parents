import { FamilyArchive } from "@/lib/archive-types";

export const SAMPLE_FAMILY_ARCHIVE: FamilyArchive = {
  schemaVersion: 1,
  archiveId: "sample-family-archive-v1",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-07-26T00:00:00.000Z",
  owner: {
    id: "owner-1",
    displayName: "Shah Family Member",
    email: "family@example.com"
  },
  settings: {
    defaultStoryPrivacy: "family"
  },
  people: [
    {
      id: "person-grandma",
      givenName: "Savita",
      familyName: "Shah",
      preferredName: "Ba",
      relationshipToYou: "Grandmother",
      isLiving: false,
      consentToShare: true,
      birthDate: "1942-03-15",
      deathDate: "2018-09-20",
      birthPlace: "Rajkot, Gujarat",
      biography: "Grandmother who migrated during early independence years. Known for her traditional recipes, textile embroidery, and calm wisdom.",
      parentIds: [],
      spouseIds: ["person-grandpa"],
      childIds: ["person-father"],
      storyIds: ["story-migration-1947", "story-recipe-tradition"],
      eventIds: ["event-rajkot-birth", "event-migration"]
    },
    {
      id: "person-grandpa",
      givenName: "Manilal",
      familyName: "Shah",
      preferredName: "Dada",
      relationshipToYou: "Grandfather",
      isLiving: false,
      consentToShare: true,
      birthDate: "1938-08-10",
      deathDate: "2012-04-05",
      birthPlace: "Jamnagar, Gujarat",
      biography: "Worked as a railway clerk for 35 years. Loved reading history books and taught all grandchildren how to play chess.",
      parentIds: [],
      spouseIds: ["person-grandma"],
      childIds: ["person-father"],
      storyIds: ["story-railway-career"],
      eventIds: ["event-railway-job"]
    },
    {
      id: "person-mother",
      givenName: "Anita",
      familyName: "Shah",
      preferredName: "Ma",
      relationshipToYou: "Mother",
      isLiving: true,
      consentToShare: true,
      birthDate: "1972-06-10",
      deathDate: undefined,
      birthPlace: "Ahmedabad, Gujarat",
      biography: "A dedicated high school mathematics teacher who emphasized dignity, financial independence, and continuous education.",
      parentIds: [],
      spouseIds: ["person-father"],
      childIds: ["person-self"],
      storyIds: ["story-teaching-resilience", "story-first-car-disagreement"],
      eventIds: ["event-mother-grad"]
    },
    {
      id: "person-father",
      givenName: "Rajesh",
      familyName: "Shah",
      preferredName: "Papa",
      relationshipToYou: "Father",
      isLiving: true,
      consentToShare: true,
      birthDate: "1968-11-03",
      deathDate: undefined,
      birthPlace: "Vadodara, Gujarat",
      biography: "Mechanical engineer who spent 30 years in manufacturing operations. Believes in patient problem solving and quiet integrity.",
      parentIds: ["person-grandma", "person-grandpa"],
      spouseIds: ["person-mother"],
      childIds: ["person-self"],
      storyIds: ["story-factory-patience", "story-uncertain-college-year", "story-first-car-disagreement"],
      eventIds: ["event-father-degree"]
    }
  ],
  stories: [
    {
      id: "story-migration-1947",
      personId: "person-grandma",
      title: "Journey across the new border",
      narrative: "In late 1947, Ba’s family relocated from Rajkot to Vadodara during the turbulent post-partition months. She remembered carrying a small brass container filled with her mother's dried spice blends and a hand-woven quilt that survived three train transfers.",
      narratorName: "Savita Shah (recorded by Ma)",
      capturedAt: "2015-10-12T14:30:00.000Z",
      tags: ["migration", "childhood", "history", "resilience"],
      privacy: "family",
      mediaIds: ["media-brass-container"],
      sourceIds: ["source-audio-interview-1"]
    },
    {
      id: "story-recipe-tradition",
      personId: "person-grandma",
      title: "Sunday Mohanthal and family gatherings",
      narrative: "Every Diwali and family reunion, Ba insisted on preparing Mohanthal over a slow kerosene stove. She taught Ma that patience in roasting the gram flour was the only secret—never rush the heat.",
      narratorName: "Anita Shah",
      capturedAt: "2024-11-01T10:00:00.000Z",
      tags: ["tradition", "culture", "cooking", "family"],
      privacy: "family",
      mediaIds: [],
      sourceIds: ["source-recipe-card"]
    },
    {
      id: "story-railway-career",
      personId: "person-grandpa",
      title: "Night shifts at Vadodara Junction",
      narrative: "Dada worked the midnight-to-eight shift at Vadodara station for twelve years. He kept a small leather notebook where he recorded locomotive arrival numbers and wrote short philosophical notes during quiet train delays.",
      narratorName: "Rajesh Shah",
      capturedAt: "2023-05-18T16:00:00.000Z",
      tags: ["work", "career", "discipline", "railways"],
      privacy: "family",
      mediaIds: ["media-leather-notebook"],
      sourceIds: ["source-photo-railway"]
    },
    {
      id: "story-teaching-resilience",
      personId: "person-mother",
      title: "Teaching through hard years",
      narrative: "During financially difficult years in the late 1990s, Ma kept repeating that education was the one asset nobody could confiscate. She took extra evening tutoring sessions, saved methodically, and ensured we always had books.",
      narratorName: "Child",
      capturedAt: "2026-01-01T00:00:00.000Z",
      tags: ["education", "resilience", "values", "mother"],
      privacy: "family",
      mediaIds: [],
      sourceIds: []
    },
    {
      id: "story-factory-patience",
      personId: "person-father",
      title: "Patience on the factory floor",
      narrative: "Papa always advised that the fastest reaction was rarely the wisest. When a boiler line broke in 2004, instead of panicking, he walked the line with technicians, listened to each operator, and identified a faulty valve seal in twenty minutes.",
      narratorName: "Child",
      capturedAt: "2026-01-03T00:00:00.000Z",
      tags: ["career", "patience", "responsibility", "father"],
      privacy: "family",
      mediaIds: [],
      sourceIds: []
    },
    {
      id: "story-first-car-disagreement",
      personId: "person-father",
      title: "Buying our first family hatchback",
      narrative: "In 2001, Papa wanted to buy a sturdy used sedan, but Ma strongly advocated for a fuel-efficient new hatchback so we would avoid repair costs. Papa remembered it as a joint decision made over tea, while Ma recalled having to show a detailed monthly fuel calculation before he agreed.",
      narratorName: "Anita & Rajesh Shah",
      capturedAt: "2025-08-14T11:20:00.000Z",
      tags: ["family", "decision", "conflicting-memory", "finance"],
      privacy: "family",
      mediaIds: [],
      sourceIds: ["source-car-receipt"]
    },
    {
      id: "story-uncertain-college-year",
      personId: "person-father",
      title: "The summer before engineering college",
      narrative: "Papa remembers entering engineering college around 1986 or 1987—the family records list his enrollment as August 1986, but his admission letter was dated July 1987. During that summer, he worked at a local bicycle repair store.",
      narratorName: "Rajesh Shah",
      capturedAt: "2025-03-10T09:15:00.000Z",
      tags: ["education", "youth", "uncertain-date", "engineering"],
      privacy: "family",
      mediaIds: [],
      sourceIds: []
    }
  ],
  events: [
    {
      id: "event-rajkot-birth",
      personId: "person-grandma",
      type: "birth",
      date: "1942-03-15",
      place: "Rajkot, Gujarat",
      description: "Birth of Savita Shah",
      sourceIds: ["source-audio-interview-1"]
    },
    {
      id: "event-migration",
      personId: "person-grandma",
      type: "migration",
      date: "1947-11-01",
      place: "Vadodara, Gujarat",
      description: "Post-partition relocation to Vadodara",
      sourceIds: ["source-audio-interview-1"]
    },
    {
      id: "event-railway-job",
      personId: "person-grandpa",
      type: "career",
      date: "1962-07-01",
      place: "Vadodara Junction",
      description: "Joined Indian Railways as junior clerk",
      sourceIds: ["source-photo-railway"]
    },
    {
      id: "event-father-degree",
      personId: "person-father",
      type: "education",
      date: "1990-06-15",
      place: "MS University Vadodara",
      description: "Graduated with B.E. in Mechanical Engineering",
      sourceIds: []
    },
    {
      id: "event-mother-grad",
      personId: "person-mother",
      type: "education",
      date: "1993-05-20",
      place: "Gujarat University Ahmedabad",
      description: "Completed B.Ed with Mathematics specialization",
      sourceIds: []
    }
  ],
  media: [
    {
      id: "media-brass-container",
      title: "Ba’s partition brass spice container",
      type: "photo",
      url: "/placeholder-brass-spice.jpg",
      capturedAt: "2015-10-12T14:30:00.000Z",
      notes: "Small brass spice box brought from Rajkot during 1947 relocation."
    },
    {
      id: "media-leather-notebook",
      title: "Dada’s 1968 railway diary",
      type: "document",
      url: "/placeholder-diary.jpg",
      capturedAt: "2023-05-18T16:00:00.000Z",
      notes: "Handwritten shift entries and notes on Vadodara Junction arrivals."
    }
  ],
  sources: [
    {
      id: "source-audio-interview-1",
      title: "Audio interview with Savita Shah (1947 memories)",
      recordedBy: "Anita Shah",
      recordedAt: "2015-10-12",
      description: "32-minute audio cassette recording digitized in 2024.",
      url: "/audio-samples/savita-interview-1947.mp3"
    },
    {
      id: "source-recipe-card",
      title: "Handwritten Mohanthal recipe card",
      recordedBy: "Savita Shah",
      recordedAt: "1988-10-20",
      description: "Original recipe card in Gujarati script.",
      url: "/recipe-mohanthal.jpg"
    },
    {
      id: "source-car-receipt",
      title: "Maruti 800 sales invoice (2001)",
      recordedBy: "Rajesh & Anita Shah",
      recordedAt: "2001-09-05",
      description: "Original purchase receipt showing family car purchase.",
      url: "/car-invoice-2001.pdf"
    }
  ],
  tags: [
    "migration", "childhood", "history", "resilience", "tradition",
    "culture", "cooking", "family", "work", "career", "discipline",
    "railways", "education", "values", "mother", "patience",
    "responsibility", "father", "conflicting-memory", "finance", "uncertain-date", "engineering"
  ]
};
