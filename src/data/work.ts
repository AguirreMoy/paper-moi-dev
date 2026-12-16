export type WorkItem = {
  title: string;
  org: string;
  period: string;
  summary: string;
  outcomes: string[];
  stack: string[];
  href?: string;
  hrefLabel?: string;
};

/** Signature work for the homepage and /work. Drawn from public resume facts only. */
export const SELECTED_WORK: WorkItem[] = [
  {
    title: "Cloud Lustre control plane",
    org: "Google",
    period: "2026 – Present",
    summary:
      "Distributed control plane APIs in Go for Google Cloud’s managed Lustre file system, built for high-throughput AI/ML workloads.",
    outcomes: [
      "Cut cluster deployment latency by 40% via gRPC communication improvements",
      "Support aggregate performance up to 10 TiB/s",
      "IAM-based mount authorization for fine-grained identity permissions",
    ],
    stack: ["Go", "gRPC", "GCP", "Lustre", "IAM"],
  },
  {
    title: "Defender for Endpoint on ARM64",
    org: "Microsoft",
    period: "2024 – 2026",
    summary:
      "Led ARM64 migration for critical Microsoft Defender for Endpoint services—modernizing architecture, containerizing workloads, and fixing Azure Linux performance bottlenecks.",
    outcomes: [
      "30% lower memory use and 15% lower CPU (COGS impact)",
      "Replatformed signature update orchestration to Kubernetes ARM clusters (−31% infra cost)",
      "Contributed technical fixes to public Microsoft repositories",
    ],
    stack: ["ARM64", "Kubernetes", "Azure", "C#", "Linux"],
  },
  {
    title: "Macie security automation",
    org: "Capital One",
    period: "2022 – 2024",
    summary:
      "Hardened Amazon Macie workflows and automated cyber incident reporting so security teams spent less time on noise and more on real signals.",
    outcomes: [
      "≈$14k/month lower Macie operational cost",
      "70% faster cybersecurity investigation time via false-alert analysis",
      "Drove serverless architecture adoption across product teams",
    ],
    stack: ["AWS", "Macie", "Serverless", "Python"],
  },
  {
    title: "Combat systems analysis tooling",
    org: "Naval Surface Warfare Center",
    period: "2018 – 2022",
    summary:
      "Built analyst-facing apps and fire-control data pipelines for AEGIS and LCS combat systems, including on-ship reconstruction support for SWATT exercises.",
    outcomes: [
      "85% faster technical report generation",
      "90% faster fire-control message processing",
      "~120 billed hours saved per detected anomaly event",
    ],
    stack: ["Python", "Flask", "Time-series", "SIMDIS"],
  },
];

export const ELSEWHERE = [
  {
    label: "GitHub",
    href: "https://github.com/AguirreMoy",
    detail: "Code, experiments, and site source",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/moises-aguirre",
    detail: "Roles, posts, and professional updates",
  },
  {
    label: "Kubernetes workshop",
    href: "/posts/kube-state-metrics-workshop/",
    detail: "AKS + kube-state-metrics + Prometheus guide",
  },
] as const;
