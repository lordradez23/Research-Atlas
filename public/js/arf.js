const categories = [
  {
    name: "Email Address",
    description: "Tools for identifying, verifying, and enriching email-based identities.",
    tools: ["Email finder", "Reverse lookup", "Breach checks", "Mailbox verification"]
  },
  {
    name: "Domain Name",
    description: "Resources for domain discovery, WHOIS review, and infrastructure mapping.",
    tools: ["WHOIS lookup", "Subdomain enumeration", "DNS analysis", "Certificate search"]
  },
  {
    name: "Cloud Infrastructure",
    description: "Cloud-focused discovery across storage, endpoints, and exposed assets.",
    tools: ["Bucket inspection", "Cloud footprinting", "Asset exposure", "Misconfiguration review"]
  },
  {
    name: "IP & MAC Address",
    description: "Address intelligence for network mapping and device attribution.",
    tools: ["IP geolocation", "MAC vendor lookup", "Network scanning", "ASN analysis"]
  },
  {
    name: "Images/Videos/Docs",
    description: "Visual and document analysis tools for extracting metadata and context.",
    tools: ["EXIF review", "Reverse image search", "Metadata extraction", "Document forensics"]
  },
  {
    name: "Social Networks",
    description: "Profiles, relationships, and account discovery across social platforms.",
    tools: ["Profile search", "Relationship mapping", "Account discovery", "Social footprinting"]
  },
  {
    name: "Instant Messaging",
    description: "Messaging service intelligence and account association discovery.",
    tools: ["Handle lookup", "Channel discovery", "Message metadata", "Account correlation"]
  },
  {
    name: "People Search Engines",
    description: "Identity and contact discovery through public directories.",
    tools: ["Name search", "Contact lookup", "Address history", "Public profile aggregation"]
  },
  {
    name: "Dating",
    description: "Resources related to dating profile and identity discovery research.",
    tools: ["Profile enumeration", "Handle matching", "Cross-platform identity", "Relationship clues"]
  },
  {
    name: "Telephone Numbers",
    description: "Phone number intelligence and caller-related enrichment.",
    tools: ["Number lookup", "Caller ID", "Carrier data", "Reverse lookup"]
  },
  {
    name: "Public Records",
    description: "Government and public datasets that reveal property or civic information.",
    tools: ["Court records", "Property records", "Licensing data", "Government filings"]
  },
  {
    name: "Compliance & Risk Intelligence",
    description: "Risk signals for sanctions, watchlists, and compliance review.",
    tools: ["Sanctions watch", "Risk scoring", "Adverse media", "Due diligence"]
  },
  {
    name: "Business Records",
    description: "Corporate and business entity enrichment for organizational research.",
    tools: ["Company registry", "Leadership lookup", "Entity search", "Financial filings"]
  },
  {
    name: "Transportation",
    description: "Vehicle, travel, and movement-related open-source resources.",
    tools: ["Vehicle lookup", "Flight data", "Shipping records", "Transit analysis"]
  },
  {
    name: "Geolocation Tools/Maps",
    description: "Maps, coordinates, and geospatial discovery utilities.",
    tools: ["Map search", "Coordinates lookup", "Satellite imagery", "Street view"]
  },
  {
    name: "OSINT Framework",
    description: "Frameworks and collections that organize broader OSINT workflows.",
    tools: ["Workflow maps", "Tool indexes", "Method guides", "Reference libraries"]
  },
  {
    name: "Search Engines",
    description: "General search tools for indexing public web content and artifacts.",
    tools: ["Web search", "Site queries", "Text index", "Advanced operators"]
  },
  {
    name: "Online Communities",
    description: "Forums, communities, and discussion hubs for discovering context.",
    tools: ["Forum search", "Community lookup", "Discussion mining", "User history"]
  },
  {
    name: "Archives",
    description: "Historical and archived content gathering across the web.",
    tools: ["Wayback search", "Archive lookup", "Historical snapshots", "Deleted content"]
  },
  {
    name: "Language Translation",
    description: "Translation support for interpreting multilingual content.",
    tools: ["Text translation", "Document translation", "Cross-language search", "Context mapping"]
  },
  {
    name: "Mobile OSINT",
    description: "Resources focused on data tied to mobile devices and ecosystems.",
    tools: ["Device metadata", "App analysis", "Mobile footprinting", "Carrier links"]
  },
  {
    name: "Dark Web",
    description: "Resources relevant to onion services and hidden web research.",
    tools: ["Onion directory", "Hidden service search", "Dark web index", "Threat monitoring"]
  },
  {
    name: "Disinformation & Media Verification",
    description: "Verification utilities for claims, images, and false narratives.",
    tools: ["Claim verification", "Image provenance", "Media tracing", "Fake content checks"]
  },
  {
    name: "Blockchain & Cryptocurrency",
    description: "Wallet, transaction, and blockchain-related entity discovery.",
    tools: ["Wallet tracing", "Transaction explorer", "Address tagging", "Chain analytics"]
  },
  {
    name: "Classifieds",
    description: "Marketplace and listing analysis for identifying people and assets.",
    tools: ["Listing search", "Seller lookup", "Ad metadata", "Cross-platform matching"]
  },
  {
    name: "Encoding/Decoding",
    description: "Tools for decoding encodings and understanding obfuscated data.",
    tools: ["Base conversion", "Hash analysis", "Cipher decoding", "Encoding inspection"]
  },
  {
    name: "AI Tools",
    description: "AI-assisted tools for summarizing, translating, and analyzing public data.",
    tools: ["Text summarization", "Language models", "Pattern extraction", "Prompted analysis"]
  },
  {
    name: "Malicious File Analysis",
    description: "Static and dynamic analysis resources for suspicious files.",
    tools: ["Sandbox results", "Hash lookup", "PE analysis", "Threat triage"]
  },
  {
    name: "Cyber Threat Intelligence",
    description: "Indicators, campaigns, and threat actor context from public feeds.",
    tools: ["IOC search", "Campaign lookup", "Threat actor insights", "TTP mapping"]
  },
  {
    name: "QoSSec",
    description: "Quality and security-oriented resources for evaluating collection reliability.",
    tools: ["Data quality", "Validation checks", "Operational safety", "Reliability review"]
  },
  {
    name: "Documentation/Evidence Capture",
    description: "Tools for preserving notes, screenshots, and evidence trails.",
    tools: ["Note capture", "Screenshot logging", "Evidence packaging", "Timeline records"]
  },
  {
    name: "Training",
    description: "Learning paths and training resources for practical OSINT workflows.",
    tools: ["Training guides", "Methodology courses", "Case studies", "Practice labs"]
  }
];

const grid = document.getElementById("category-grid");
const resultsCount = document.getElementById("results-count");
const detailTitle = document.getElementById("detail-title");
const detailDescription = document.getElementById("detail-description");
const detailList = document.getElementById("detail-list");
const searchInput = document.getElementById("search-input");
const clearButton = document.getElementById("clear-search");

let activeCategory = categories[0].name;

function renderCategories() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = categories.filter(function(category) {
    const haystack = [category.name, category.description].concat(category.tools).join(" ").toLowerCase();
    return haystack.includes(query);
  });

  resultsCount.textContent = query
    ? "Showing " + filtered.length + " matching lanes"
    : "Showing all " + categories.length + " categories in the atlas";

  if (!filtered.length) {
    grid.innerHTML = '<div class="no-results">No matching categories found.</div>';
    detailTitle.textContent = "No matches";
    detailDescription.textContent = "Try a broader term to uncover more lanes in the atlas.";
    detailList.innerHTML = "";
    return;
  }

  const activeStillVisible = filtered.some(function(category) {
    return category.name === activeCategory;
  });

  if (!activeStillVisible) {
    activeCategory = filtered[0].name;
  }

  grid.innerHTML = filtered.map(function(category) {
    const isActive = category.name === activeCategory;
    return '<button class="category-card' + (isActive ? ' active' : '') + '" type="button" data-name="' + category.name + '">' +
      '<span class="card-title">' + category.name + '</span>' +
      '<span class="card-description">' + category.description + '</span>' +
      '<span class="card-meta">Open lane</span>' +
      '</button>';
  }).join("");

  grid.querySelectorAll(".category-card").forEach(function(button) {
    button.addEventListener("click", function() {
      activeCategory = button.getAttribute("data-name");
      renderCategories();
      renderDetail();
    });
  });

  renderDetail();
}

function renderDetail() {
  const selected = categories.find(function(category) {
    return category.name === activeCategory;
  });

  if (!selected) {
    detailTitle.textContent = "Choose a category";
    detailDescription.textContent = "Choose a card to explore the tools tied to that path of investigation.";
    detailList.innerHTML = "";
    return;
  }

  detailTitle.textContent = selected.name;
  detailDescription.textContent = selected.description;
  detailList.innerHTML = selected.tools.map(function(tool) {
    return '<span class="tool-chip">' + tool + '</span>';
  }).join("");
}

searchInput.addEventListener("input", renderCategories);
clearButton.addEventListener("click", function() {
  searchInput.value = "";
  renderCategories();
  searchInput.focus();
});

renderCategories();
