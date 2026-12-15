export type ChatSummary = {
  id: string;
  title: string;
  pinned?: boolean;
  archived?: boolean;
};

export type Account = {
  name: string;
  plan: string;
  initials: string;
};

export const ACCOUNT: Account = {
  name: "Zahid Azam",
  plan: "Free",
  initials: "ZA",
};

export const CHATS: ChatSummary[] = [
  { id: "c1", title: "DeepSeek Checkpoint Update" },
  { id: "c2", title: "Chitral Product Feed" },
  { id: "c3", title: "Refine Neuraflix Logo" },
  { id: "c4", title: "Logo design request" },
  { id: "c5", title: "Logo design refinement" },
  { id: "c6", title: "Create ASCII Bina Text" },
  { id: "c7", title: "XML Variant Comparison" },
  { id: "c8", title: "Meta Ads Guidance" },
  { id: "c9", title: "Text Extraction" },
  { id: "c10", title: "Attention Formula Design" },
];
