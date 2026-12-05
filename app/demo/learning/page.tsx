"use client";

import { useEffect, useState } from "react";
// import TopicSearch from "@/components/learning/TopicSearch";
// import SyllabusGrid from "@/components/learning/SyllabusGrid";
// import QuickStats from "@/components/learning/QuickStats";
import { FiBookOpen, FiTarget, FiAward } from "react-icons/fi";
import { motion } from "framer-motion";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";
import { mathSyllabus, crsSyllabus, chemistrySyllabus } from "@/utils/syllabus";
import { fetchUserSubjects } from "@/lib/requests";
import { SectionLoader } from "@/components/dashboard/Preloader";
import { SyllabusSelectorTwo } from "@/components/dashboard/SyllabusSelector";
import { useRouter } from "next/navigation";

interface Subtopic {
  id: string;
  title: string;
  order: number | null;
  content: string;
  summary: string;
  keyTerms: any[];
  examTips: string;
  memoryTrick: string;
  html: string | null;
  topicId: string;
  createdAt: string;
  updatedAt: string;
}

interface Topic {
  id: string;
  title: string;
  content: string;
  order: number | null;
  createdAt: string;
  updatedAt: string;
  explanation: string;
  memoryTrick: string;
  syllabusId: string;
  subtopics: Subtopic[];
}

interface Syllabus {
  id: string;
  title: string;
  description: string | null;
  order: number | null;
  createdAt: string;
  updatedAt: string;
  subjectId: string;
  topics: Topic[];
}

export default function LearningPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [userProgress, setUserProgress] = useState([]);
  const [topicsCompletion, setTopicsCompletion] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const router = useRouter();
  // const [subjects, setSubjects] = useState([]);

  const [selectedTopics, setSelectedTopics] = useState<Set<string>>(new Set());
  const [selectedSubTopics, setSelectedSubTopics] = useState<Set<string>>(
    new Set(),
  );

  const [activeTab, setActiveTab] = useState("CHE");
  type Subject = { code: string; name: string; id: string };
  const [subjects, setSubjects] = useState<Subject[]>([
    {
      name: "Chemistry",
      code: "CHE",
      id: "2dd69e78-e294-44da-8e4d-d4c2e2c883bb",
    },
    {
      name: "Christain Religious Studies",
      code: "CRS",
      id: "e0e6f88a-9c92-483d-b6fc-8bdb0108441c",
    },
    {
      name: "Mathematics",
      code: "MATH",
      id: "d1d321b3-d15a-403d-a96b-e10ceccbcdb7",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const [syllabi, setSyllabi] = useState<Syllabus[]>([
    {
      id: "ff4a4518-75c8-467f-ba28-b11e399add56",
      title: "CRS Syllabus",
      description: null,
      order: null,
      createdAt: "2026-02-09T11:16:25.111Z",
      updatedAt: "2026-02-09T11:16:25.111Z",
      subjectId: "e0e6f88a-9c92-483d-b6fc-8bdb0108441c",
      topics: [
        {
          id: "cmlf2tw05003kpdpsm8kp9j0o",
          title: "The Sovereignty of God",
          content: "",
          order: 1,
          createdAt: "2026-02-09T11:16:25.541Z",
          updatedAt: "2026-02-09T11:16:25.541Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "ff4a4518-75c8-467f-ba28-b11e399add56",
          subtopics: [
            {
              id: "cmlf2tway003mpdpsucqgtnt0",
              title: "God as Creator and Controller of the Universe",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2tw05003kpdpsm8kp9j0o",
              createdAt: "2026-02-09T11:16:25.930Z",
              updatedAt: "2026-02-09T11:16:25.930Z",
            },
          ],
        },
        {
          id: "cmlf2twmd003opdps1rz06b5o",
          title: "The Covenant",
          content: "",
          order: 2,
          createdAt: "2026-02-09T11:16:26.341Z",
          updatedAt: "2026-02-09T11:16:26.341Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "ff4a4518-75c8-467f-ba28-b11e399add56",
          subtopics: [
            {
              id: "cmlf2twsa003qpdps211e9wtg",
              title: "The flood and God’s covenant with Noah",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2twmd003opdps1rz06b5o",
              createdAt: "2026-02-09T11:16:26.554Z",
              updatedAt: "2026-02-09T11:16:26.554Z",
            },
            {
              id: "cmlf2twxg003spdpszwqfmelp",
              title: "God’s covenant with Abraham",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2twmd003opdps1rz06b5o",
              createdAt: "2026-02-09T11:16:26.740Z",
              updatedAt: "2026-02-09T11:16:26.740Z",
            },
            {
              id: "cmlf2tx2r003updpsxqe7i8xh",
              title: "God’s covenant with Israel",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2twmd003opdps1rz06b5o",
              createdAt: "2026-02-09T11:16:26.931Z",
              updatedAt: "2026-02-09T11:16:26.931Z",
            },
            {
              id: "cmlf2tx8z003wpdpsenchu0f8",
              title: "The New Covenant",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2twmd003opdps1rz06b5o",
              createdAt: "2026-02-09T11:16:27.156Z",
              updatedAt: "2026-02-09T11:16:27.156Z",
            },
          ],
        },
        {
          id: "cmlf2txeb003ypdpsg1ca6ctu",
          title: "Leadership Qualities",
          content: "",
          order: 3,
          createdAt: "2026-02-09T11:16:27.347Z",
          updatedAt: "2026-02-09T11:16:27.347Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "ff4a4518-75c8-467f-ba28-b11e399add56",
          subtopics: [
            {
              id: "cmlf2txjp0040pdps0fc6kcoz",
              title: "Joseph",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2txeb003ypdpsg1ca6ctu",
              createdAt: "2026-02-09T11:16:27.541Z",
              updatedAt: "2026-02-09T11:16:27.541Z",
            },
            {
              id: "cmlf2txp30042pdpswdp7ygq1",
              title: "Moses",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2txeb003ypdpsg1ca6ctu",
              createdAt: "2026-02-09T11:16:27.735Z",
              updatedAt: "2026-02-09T11:16:27.735Z",
            },
            {
              id: "cmlf2txuj0044pdps4qbba35e",
              title: "Joshua",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2txeb003ypdpsg1ca6ctu",
              createdAt: "2026-02-09T11:16:27.931Z",
              updatedAt: "2026-02-09T11:16:27.931Z",
            },
            {
              id: "cmlf2txzv0046pdpshgsod70y",
              title: "Judges (Deborah, Gideon, Samson)",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2txeb003ypdpsg1ca6ctu",
              createdAt: "2026-02-09T11:16:28.123Z",
              updatedAt: "2026-02-09T11:16:28.123Z",
            },
          ],
        },
        {
          id: "cmlf2ty5e0048pdps4tfpn9i7",
          title: "Divine Providence, Guidance and Protection",
          content: "",
          order: 4,
          createdAt: "2026-02-09T11:16:28.323Z",
          updatedAt: "2026-02-09T11:16:28.323Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "ff4a4518-75c8-467f-ba28-b11e399add56",
          subtopics: [
            {
              id: "cmlf2tyap004apdpslucvko92",
              title: "Guidance",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2ty5e0048pdps4tfpn9i7",
              createdAt: "2026-02-09T11:16:28.513Z",
              updatedAt: "2026-02-09T11:16:28.513Z",
            },
            {
              id: "cmlf2tyg5004cpdpsh7ylip6a",
              title: "Protection",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2ty5e0048pdps4tfpn9i7",
              createdAt: "2026-02-09T11:16:28.709Z",
              updatedAt: "2026-02-09T11:16:28.709Z",
            },
            {
              id: "cmlf2tylh004epdps3ljl3k76",
              title: "Provision",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2ty5e0048pdps4tfpn9i7",
              createdAt: "2026-02-09T11:16:28.902Z",
              updatedAt: "2026-02-09T11:16:28.902Z",
            },
          ],
        },
      ],
    },
    {
      id: "9a50c5b0-7a5e-4f34-9be3-db77370bc916",
      title: "Chemistry - Syllabus",
      description: null,
      order: null,
      createdAt: "2026-02-09T11:20:30.001Z",
      updatedAt: "2026-02-09T11:20:30.001Z",
      subjectId: "2dd69e78-e294-44da-8e4d-d4c2e2c883bb",
      topics: [
        {
          id: "cmlf2z4sa00dupdps619d4ep0",
          title:
            "Separation of Mixtures and Purification of Chemical Substances",
          content: "",
          order: 1,
          createdAt: "2026-02-09T11:20:30.203Z",
          updatedAt: "2026-02-09T11:20:30.203Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "9a50c5b0-7a5e-4f34-9be3-db77370bc916",
          subtopics: [
            {
              id: "cmlf2z4xx00dwpdps7tdp04jh",
              title: "Elements, compounds and mixtures",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z4sa00dupdps619d4ep0",
              createdAt: "2026-02-09T11:20:30.406Z",
              updatedAt: "2026-02-09T11:20:30.406Z",
            },
            {
              id: "cmlf2z53g00dypdpsm8kztw18",
              title: "Chemical and physical changes",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z4sa00dupdps619d4ep0",
              createdAt: "2026-02-09T11:20:30.604Z",
              updatedAt: "2026-02-09T11:20:30.604Z",
            },
            {
              id: "cmlf2z58z00e0pdpsefekst53",
              title: "Pure and impure substances",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z4sa00dupdps619d4ep0",
              createdAt: "2026-02-09T11:20:30.803Z",
              updatedAt: "2026-02-09T11:20:30.803Z",
            },
            {
              id: "cmlf2z5e900e2pdps1rw9t780",
              title: "Boiling, density, freezing and melting points",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z4sa00dupdps619d4ep0",
              createdAt: "2026-02-09T11:20:30.993Z",
              updatedAt: "2026-02-09T11:20:30.993Z",
            },
            {
              id: "cmlf2z5jn00e4pdps20sw72al",
              title:
                "Separation processes: Evaporation, simple and fractional distillation, sublimation, re-crystallization, paper and column chromatography, simple and fractional crystallization, magnetization, decantation, filtration and centrifugation",
              order: 5,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z4sa00dupdps619d4ep0",
              createdAt: "2026-02-09T11:20:31.187Z",
              updatedAt: "2026-02-09T11:20:31.187Z",
            },
          ],
        },
        {
          id: "cmlf2z5p600e6pdps1flyfrxn",
          title: "Chemical Combination",
          content: "",
          order: 2,
          createdAt: "2026-02-09T11:20:31.386Z",
          updatedAt: "2026-02-09T11:20:31.386Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "9a50c5b0-7a5e-4f34-9be3-db77370bc916",
          subtopics: [
            {
              id: "cmlf2z5up00e8pdpsvcdkjn6s",
              title: "Laws of definite, multiple and reciprocal proportions",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z5p600e6pdps1flyfrxn",
              createdAt: "2026-02-09T11:20:31.585Z",
              updatedAt: "2026-02-09T11:20:31.585Z",
            },
            {
              id: "cmlf2z60a00eapdps3rvh43d2",
              title: "Law of conservation of matter",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z5p600e6pdps1flyfrxn",
              createdAt: "2026-02-09T11:20:31.787Z",
              updatedAt: "2026-02-09T11:20:31.787Z",
            },
            {
              id: "cmlf2z67i00ecpdpsopvqhanu",
              title: "Chemical symbols, formulae, equations and their uses",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z5p600e6pdps1flyfrxn",
              createdAt: "2026-02-09T11:20:32.045Z",
              updatedAt: "2026-02-09T11:20:32.045Z",
            },
            {
              id: "cmlf2z6di00eepdpsvjq88j2n",
              title: "Relative atomic mass based on 12C=12",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z5p600e6pdps1flyfrxn",
              createdAt: "2026-02-09T11:20:32.262Z",
              updatedAt: "2026-02-09T11:20:32.262Z",
            },
            {
              id: "cmlf2z6j900egpdps2a2ll5em",
              title: "The mole concept and stoichiometry of reactions",
              order: 5,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z5p600e6pdps1flyfrxn",
              createdAt: "2026-02-09T11:20:32.469Z",
              updatedAt: "2026-02-09T11:20:32.469Z",
            },
          ],
        },
        {
          id: "cmlf2z6p100eipdps8x9qe4g0",
          title: "Kinetic Theory of Matter and Gas Laws",
          content: "",
          order: 3,
          createdAt: "2026-02-09T11:20:32.677Z",
          updatedAt: "2026-02-09T11:20:32.677Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "9a50c5b0-7a5e-4f34-9be3-db77370bc916",
          subtopics: [
            {
              id: "cmlf2z6uz00ekpdps8peufrq5",
              title:
                "Phenomena to support the kinetic theory of matter using melting, vapourization, boiling, freezing, condensation",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z6p100eipdps8x9qe4g0",
              createdAt: "2026-02-09T11:20:32.891Z",
              updatedAt: "2026-02-09T11:20:32.891Z",
            },
            {
              id: "cmlf2z70x00empdpshuv5dvr3",
              title:
                "The laws of Boyle, Charles, Avogadro, Gay-Lussac, Graham and Dalton (law of partial pressure), molar volume and atomicity of gases",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z6p100eipdps8x9qe4g0",
              createdAt: "2026-02-09T11:20:33.105Z",
              updatedAt: "2026-02-09T11:20:33.105Z",
            },
            {
              id: "cmlf2z76f00eopdps88rru3gz",
              title: "The ideal gas equation (PV = nRT)",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z6p100eipdps8x9qe4g0",
              createdAt: "2026-02-09T11:20:33.304Z",
              updatedAt: "2026-02-09T11:20:33.304Z",
            },
            {
              id: "cmlf2z7by00eqpdps8jpmj6u8",
              title:
                "The relationship between vapour density of gases and the relative molecular mass",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z6p100eipdps8x9qe4g0",
              createdAt: "2026-02-09T11:20:33.502Z",
              updatedAt: "2026-02-09T11:20:33.502Z",
            },
            {
              id: "cmlf2z7hn00espdpsqfothqga",
              title: "Ideal and real gases",
              order: 5,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z6p100eipdps8x9qe4g0",
              createdAt: "2026-02-09T11:20:33.707Z",
              updatedAt: "2026-02-09T11:20:33.707Z",
            },
          ],
        },
        {
          id: "cmlf2z7ni00eupdpsuv3ujuz4",
          title: "Atomic Structure and Bonding",
          content: "",
          order: 4,
          createdAt: "2026-02-09T11:20:33.918Z",
          updatedAt: "2026-02-09T11:20:33.918Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "9a50c5b0-7a5e-4f34-9be3-db77370bc916",
          subtopics: [
            {
              id: "cmlf2z7t500ewpdpssuedo1ga",
              title:
                "The concept of atoms, molecules and ions, the works of Dalton, Millikan, Rutherford, Moseley, Thompson and Bohr",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z7ni00eupdpsuv3ujuz4",
              createdAt: "2026-02-09T11:20:34.121Z",
              updatedAt: "2026-02-09T11:20:34.121Z",
            },
            {
              id: "cmlf2z7ys00eypdpsdv7rlp6i",
              title:
                "Atomic structure, the four quantum numbers, the principles that govern the arrangement of atoms into orbitals",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z7ni00eupdpsuv3ujuz4",
              createdAt: "2026-02-09T11:20:34.324Z",
              updatedAt: "2026-02-09T11:20:34.324Z",
            },
            {
              id: "cmlf2z84a00f0pdpsitmztv3b",
              title:
                "Electron configuration, atomic number, mass number and isotopes",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z7ni00eupdpsuv3ujuz4",
              createdAt: "2026-02-09T11:20:34.522Z",
              updatedAt: "2026-02-09T11:20:34.522Z",
            },
            {
              id: "cmlf2z89u00f2pdpsf8yx5pe7",
              title: "Shapes of s and p orbitals",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z7ni00eupdpsuv3ujuz4",
              createdAt: "2026-02-09T11:20:34.722Z",
              updatedAt: "2026-02-09T11:20:34.722Z",
            },
          ],
        },
        {
          id: "cmlf2z8fe00f4pdpsixm7zuqk",
          title: "Periodic Table and Periodicity of Elements",
          content: "",
          order: 5,
          createdAt: "2026-02-09T11:20:34.922Z",
          updatedAt: "2026-02-09T11:20:34.922Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "9a50c5b0-7a5e-4f34-9be3-db77370bc916",
          subtopics: [
            {
              id: "cmlf2z8kz00f6pdpscapxqemo",
              title:
                "Presentation of the periodic table with a view to recognizing families of elements",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z8fe00f4pdpsixm7zuqk",
              createdAt: "2026-02-09T11:20:35.124Z",
              updatedAt: "2026-02-09T11:20:35.124Z",
            },
            {
              id: "cmlf2z8qh00f8pdps97l3t89x",
              title:
                "Variation of properties: ionization energy, ionic radii, electron affinity, electronegativity, electrical and thermal conductivities",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf2z8fe00f4pdpsixm7zuqk",
              createdAt: "2026-02-09T11:20:35.322Z",
              updatedAt: "2026-02-09T11:20:35.322Z",
            },
          ],
        },
      ],
    },
    {
      id: "5d979a05-ae74-4b94-8efe-35c8f3f70e1d",
      title: "Maths - Syllabus",
      description: null,
      order: null,
      createdAt: "2026-02-09T11:21:37.859Z",
      updatedAt: "2026-02-09T11:21:37.859Z",
      subjectId: "d1d321b3-d15a-403d-a96b-e10ceccbcdb7",
      topics: [
        {
          id: "cmlf30lb900j2pdpsyxrtjd0j",
          title: "Number bases/Modular Arithmetic",
          content: "",
          order: 1,
          createdAt: "2026-02-09T11:21:38.277Z",
          updatedAt: "2026-02-09T11:21:38.277Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "5d979a05-ae74-4b94-8efe-35c8f3f70e1d",
          subtopics: [
            {
              id: "cmlf30ln800j4pdpsb93c5x0p",
              title: "operations in different number bases from 2 to 10",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30lb900j2pdpsyxrtjd0j",
              createdAt: "2026-02-09T11:21:38.708Z",
              updatedAt: "2026-02-09T11:21:38.708Z",
            },
            {
              id: "cmlf30lyv00j6pdpsjhaud6gw",
              title:
                "conversion from one base to another including fractional parts",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30lb900j2pdpsyxrtjd0j",
              createdAt: "2026-02-09T11:21:39.127Z",
              updatedAt: "2026-02-09T11:21:39.127Z",
            },
            {
              id: "cmlf30m4400j8pdps2l162cgi",
              title: "modular arithmetic",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30lb900j2pdpsyxrtjd0j",
              createdAt: "2026-02-09T11:21:39.316Z",
              updatedAt: "2026-02-09T11:21:39.316Z",
            },
          ],
        },
        {
          id: "cmlf30m9p00japdpss0crnb4m",
          title: "Fractions, Decimals, Approximations and Percentages",
          content: "",
          order: 2,
          createdAt: "2026-02-09T11:21:39.517Z",
          updatedAt: "2026-02-09T11:21:39.517Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "5d979a05-ae74-4b94-8efe-35c8f3f70e1d",
          subtopics: [
            {
              id: "cmlf30mi300jcpdps51syzpro",
              title: "fractions and decimals",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:39.818Z",
              updatedAt: "2026-02-09T11:21:39.818Z",
            },
            {
              id: "cmlf30mnm00jepdpsi60q2ean",
              title: "significant figures",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:40.018Z",
              updatedAt: "2026-02-09T11:21:40.018Z",
            },
            {
              id: "cmlf30mtc00jgpdps2uul7d9h",
              title: "decimal places",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:40.224Z",
              updatedAt: "2026-02-09T11:21:40.224Z",
            },
            {
              id: "cmlf30mzc00jipdpsjaafyyu0",
              title: "percentage errors",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:40.428Z",
              updatedAt: "2026-02-09T11:21:40.428Z",
            },
            {
              id: "cmlf30n5300jkpdps8ia0jvsd",
              title: "simple interest",
              order: 5,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:40.647Z",
              updatedAt: "2026-02-09T11:21:40.647Z",
            },
            {
              id: "cmlf30nau00jmpdps2tro4hxs",
              title: "profit and loss percent",
              order: 6,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:40.854Z",
              updatedAt: "2026-02-09T11:21:40.854Z",
            },
            {
              id: "cmlf30nh300jopdpsewklrlku",
              title: "ratio, proportion and rate",
              order: 7,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:41.079Z",
              updatedAt: "2026-02-09T11:21:41.079Z",
            },
            {
              id: "cmlf30nmi00jqpdpsnw4wm1ub",
              title: "shares and valued added tax (VAT)",
              order: 8,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30m9p00japdpss0crnb4m",
              createdAt: "2026-02-09T11:21:41.274Z",
              updatedAt: "2026-02-09T11:21:41.274Z",
            },
          ],
        },
        {
          id: "cmlf30nrx00jspdpsqmraipqo",
          title: "Indices, Logarithms and Surds",
          content: "",
          order: 3,
          createdAt: "2026-02-09T11:21:41.469Z",
          updatedAt: "2026-02-09T11:21:41.469Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "5d979a05-ae74-4b94-8efe-35c8f3f70e1d",
          subtopics: [
            {
              id: "cmlf30nx600jupdps94i6k22o",
              title: "laws of indices",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:41.658Z",
              updatedAt: "2026-02-09T11:21:41.658Z",
            },
            {
              id: "cmlf30o3100jwpdpsf4n1dfrp",
              title: "equations involving indices",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:41.870Z",
              updatedAt: "2026-02-09T11:21:41.870Z",
            },
            {
              id: "cmlf30o8f00jypdps1r0p8noe",
              title: "standard form",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:42.063Z",
              updatedAt: "2026-02-09T11:21:42.063Z",
            },
            {
              id: "cmlf30ods00k0pdps35ezi2b5",
              title: "laws of logarithm",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:42.256Z",
              updatedAt: "2026-02-09T11:21:42.256Z",
            },
            {
              id: "cmlf30oj800k2pdpsj9i32mk5",
              title: "logarithm of any positive number to a given base",
              order: 5,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:42.452Z",
              updatedAt: "2026-02-09T11:21:42.452Z",
            },
            {
              id: "cmlf30op300k4pdpscyismgkv",
              title: "change of bases in logarithm and application",
              order: 6,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:42.663Z",
              updatedAt: "2026-02-09T11:21:42.663Z",
            },
            {
              id: "cmlf30oui00k6pdps3bx944qy",
              title: "relationship between indices and logarithm",
              order: 7,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:42.858Z",
              updatedAt: "2026-02-09T11:21:42.858Z",
            },
            {
              id: "cmlf30p0600k8pdpse1rqmxpp",
              title: "Surds",
              order: 8,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30nrx00jspdpsqmraipqo",
              createdAt: "2026-02-09T11:21:43.062Z",
              updatedAt: "2026-02-09T11:21:43.062Z",
            },
          ],
        },
        {
          id: "cmlf30pdt00kapdpseq25waf1",
          title: "Sets",
          content: "",
          order: 4,
          createdAt: "2026-02-09T11:21:43.553Z",
          updatedAt: "2026-02-09T11:21:43.553Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "5d979a05-ae74-4b94-8efe-35c8f3f70e1d",
          subtopics: [
            {
              id: "cmlf30pmq00kcpdpscnolicub",
              title: "types of sets",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30pdt00kapdpseq25waf1",
              createdAt: "2026-02-09T11:21:43.874Z",
              updatedAt: "2026-02-09T11:21:43.874Z",
            },
            {
              id: "cmlf30psa00kepdpsthjj6wt4",
              title: "algebra of sets",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30pdt00kapdpseq25waf1",
              createdAt: "2026-02-09T11:21:44.074Z",
              updatedAt: "2026-02-09T11:21:44.074Z",
            },
            {
              id: "cmlf30pxq00kgpdpsku0e8jod",
              title: "Venn diagrams and their applications",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30pdt00kapdpseq25waf1",
              createdAt: "2026-02-09T11:21:44.270Z",
              updatedAt: "2026-02-09T11:21:44.270Z",
            },
          ],
        },
        {
          id: "cmlf30q2w00kipdpsopeknmay",
          title: "Polynomials",
          content: "",
          order: 5,
          createdAt: "2026-02-09T11:21:44.457Z",
          updatedAt: "2026-02-09T11:21:44.457Z",
          explanation: "",
          memoryTrick: "",
          syllabusId: "5d979a05-ae74-4b94-8efe-35c8f3f70e1d",
          subtopics: [
            {
              id: "cmlf30q8700kkpdps1osfcbpx",
              title: "change of subject of formula",
              order: 1,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30q2w00kipdpsopeknmay",
              createdAt: "2026-02-09T11:21:44.647Z",
              updatedAt: "2026-02-09T11:21:44.647Z",
            },
            {
              id: "cmlf30qdz00kmpdpsl6gazuwr",
              title:
                "addition, subtraction, multiplication and division of polynomials",
              order: 2,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30q2w00kipdpsopeknmay",
              createdAt: "2026-02-09T11:21:44.855Z",
              updatedAt: "2026-02-09T11:21:44.855Z",
            },
            {
              id: "cmlf30qji00kopdpswjht530l",
              title: "factorization of polynomials of degree not exceeding 3",
              order: 3,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30q2w00kipdpsopeknmay",
              createdAt: "2026-02-09T11:21:45.054Z",
              updatedAt: "2026-02-09T11:21:45.054Z",
            },
            {
              id: "cmlf30qp300kqpdpsuoflzj77",
              title: "roots of polynomials not exceeding degree 3",
              order: 4,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30q2w00kipdpsopeknmay",
              createdAt: "2026-02-09T11:21:45.255Z",
              updatedAt: "2026-02-09T11:21:45.255Z",
            },
            {
              id: "cmlf30quc00kspdpsuedk30xy",
              title: "factor and remainder theorems",
              order: 5,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30q2w00kipdpsopeknmay",
              createdAt: "2026-02-09T11:21:45.444Z",
              updatedAt: "2026-02-09T11:21:45.444Z",
            },
            {
              id: "cmlf30r0400kupdpsbf5umjkq",
              title:
                "simultaneous equations including one linear one quadratic",
              order: 6,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30q2w00kipdpsopeknmay",
              createdAt: "2026-02-09T11:21:45.653Z",
              updatedAt: "2026-02-09T11:21:45.653Z",
            },
            {
              id: "cmlf30r6y00kwpdpsnzzb0wwg",
              title: "graphs of polynomials of degree not greater than 3",
              order: 7,
              content: "",
              summary: "",
              keyTerms: [],
              examTips: "",
              memoryTrick: "",
              html: null,
              topicId: "cmlf30q2w00kipdpsopeknmay",
              createdAt: "2026-02-09T11:21:45.899Z",
              updatedAt: "2026-02-09T11:21:45.899Z",
            },
          ],
        },
      ],
    },
  ]);

  const syllabii: Record<string, any> = {
    MATH: mathSyllabus,
    CRS: crsSyllabus,
    CHE: chemistrySyllabus,
  };

  const startExam = async () => {
    setLoading(true);
    try {
      router.push(`learning/${selectedTopicId}`);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleTopicToggle = (topic: any) => {
    // topic will now have id and Topic
    const newSelected = new Set(selectedTopics);

    if (newSelected.has(topic.Topic)) {
      newSelected.delete(topic.Topic);
      // Also remove all subtopics of this topic
      const newSubTopics = new Set(selectedSubTopics);
      topic.subTopic.forEach((sub: string) => newSubTopics.delete(sub));
      setSelectedSubTopics(newSubTopics);
    } else {
      // Clear any previously selected topic (since we only want one)
      newSelected.clear();
      newSelected.add(topic.Topic);

      // Select all subtopics of this topic
      const newSubTopics = new Set(selectedSubTopics);
      topic.subTopic.forEach((sub: string) => newSubTopics.add(sub));
      setSelectedSubTopics(newSubTopics);

      // Store the selected topic ID for navigation
      setSelectedTopicId(topic.id);
    }
    setSelectedTopics(newSelected);
  };

  const handleSubTopicToggle = (subTopic: string) => {
    const newSelected = new Set(selectedSubTopics);

    if (newSelected.has(subTopic)) {
      newSelected.delete(subTopic);
      // If removing last subtopic of a topic, deselect the topic too
      const topic = mathSyllabus.find((item) =>
        item.subTopic.includes(subTopic),
      );
      if (topic) {
        const hasOtherSelected = topic.subTopic.some(
          (sub) => sub !== subTopic && newSelected.has(sub),
        );
        if (!hasOtherSelected) {
          const newTopics = new Set(selectedTopics);
          newTopics.delete(topic.Topic);
          setSelectedTopics(newTopics);
        }
      }
    } else {
      newSelected.add(subTopic);
      // If selecting all subtopics of a topic, select the topic too
      const topic = mathSyllabus.find((item) =>
        item.subTopic.includes(subTopic),
      );
      if (topic) {
        const allSelected = topic.subTopic.every((sub) =>
          sub === subTopic ? true : selectedSubTopics.has(sub),
        );
        if (allSelected) {
          const newTopics = new Set(selectedTopics);
          newTopics.add(topic.Topic);
          setSelectedTopics(newTopics);
        }
      }
    }

    setSelectedSubTopics(newSelected);
  };

  const handleSelectAll = () => {
    const allTopics = new Set(mathSyllabus.map((item) => item.Topic));
    const allSubTopics = new Set(mathSyllabus.flatMap((item) => item.subTopic));
    setSelectedTopics(allTopics);
    setSelectedSubTopics(allSubTopics);
  };

  const handleClearAll = () => {
    setSelectedTopics(new Set());
    setSelectedSubTopics(new Set());
  };

  const getActiveSyllabus = () => {
    if (!activeTab || !syllabi.length) return [];

    // Find the selected subject from your subjects array (now includes ID!)
    const selectedSubject = subjects.find((s) => s.code === activeTab);

    if (!selectedSubject) return [];

    // Find the syllabus that belongs to this subject by matching subjectId
    const subjectSyllabus = syllabi.find(
      (s) => s.subjectId === selectedSubject.id,
    );

    if (!subjectSyllabus) return [];

    return subjectSyllabus.topics.map((topic) => ({
      id: topic.id,
      Topic: topic.title,
      subTopic: topic.subtopics.map((st) => st.title),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <motion.div
        className="rounded-3xl p-8 relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
          border: "1px solid rgba(62, 106, 225, 0.3)",
        }}
      >
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: `${200 + i * 100}px`,
                height: `${200 + i * 100}px`,
                background: `radial-gradient(circle, rgba(62, 106, 225, 0.1) 0%, transparent 70%)`,
                top: `${-50 + i * 80}px`,
                right: `${-50 + i * 60}px`,
              }}
              animate={{
                y: [0, 20, 0],
                x: [0, 15, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                delay: i * 0.5,
              }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <div className="flex items-center mb-4">
            <FiBookOpen
              className="text-3xl mr-3"
              style={{ color: "#3E6AE1" }}
            />
            <h1
              className="text-4xl font-bold bg-clip-text text-transparent"
              style={{
                backgroundImage: "linear-gradient(90deg, #3E6AE1, #667EEA)",
              }}
            >
              Smart Learning Hub
            </h1>
          </div>
          <p className="text-xl opacity-80 max-w-2xl">
            Interactive lessons designed for modern learners. Read less,
            understand more.
          </p>

          <div className="flex items-center space-x-6 mt-6">
            <div className="flex items-center">
              <FiTarget className="mr-2" style={{ color: "#10B981" }} />
              <span>Personalized Path</span>
            </div>
            <div className="flex items-center">
              <FiAward className="mr-2" style={{ color: "#FFD700" }} />
              <span>Gamified Progress</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Featured Topics */}

      {subjects?.length > 0 ? (
        <div>
          <div
            className="flex space-x-2 p-1 mb-8 rounded-xl bg-opacity-10"
            style={{ backgroundColor: "rgba(62, 106, 225, 0.1)" }}
          >
            {subjects?.map((tab, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(tab.code as "MATH" | "CRS" | "CHE")}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  activeTab === tab.code
                    ? "text-white"
                    : "text-opacity-70 hover:text-opacity-100"
                }`}
                style={{
                  backgroundColor:
                    activeTab === tab.code ? "#3E6AE1" : "transparent",
                }}
              >
                {tab.name}
              </button>
            ))}
          </div>

          {syllabi.length > 0 && activeTab && (
            <SyllabusSelectorTwo
              syllabus={getActiveSyllabus()} // This now includes IDs
              selectedTopics={selectedTopics}
              selectedSubTopics={selectedSubTopics}
              onTopicToggle={handleTopicToggle}
              onSubTopicToggle={handleSubTopicToggle}
              onSelectAll={handleSelectAll}
              onClearAll={handleClearAll}
              handleSubmit={startExam}
              loading={loading}
            />
          )}
        </div>
      ) : (
        <SectionLoader />
      )}
    </div>
  );
}
