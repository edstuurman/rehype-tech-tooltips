/**
 * Starter dictionary of 48 standard engineering, cloud, networking, storage,
 * hardware, virtualization, security, and DevOps acronyms.
 */
export const STARTER_TECH_TERMS = {
  // Cloud
  AWS: {
    term: 'AWS',
    name: 'Amazon Web Services',
    definition:
      'On-demand cloud computing platform providing compute, object storage, content delivery, and managed infrastructure services across global regions.',
    category: 'Cloud',
    aliases: ['Amazon Web Services'],
  },
  S3: {
    term: 'S3',
    name: 'Simple Storage Service',
    definition:
      'Scalable object storage offering 99.999999999% (11 9s) durability with fine-grained IAM policies, lifecycle rules, and versioning.',
    category: 'Cloud',
    aliases: ['AWS S3', 'Amazon S3'],
  },
  EC2: {
    term: 'EC2',
    name: 'Elastic Compute Cloud',
    definition:
      'Foundational cloud compute service providing resizable virtual machine instances on demand.',
    category: 'Cloud',
    aliases: ['Amazon EC2', 'AWS EC2'],
  },
  ECS: {
    term: 'ECS',
    name: 'Elastic Container Service',
    definition:
      'Managed container orchestration service for running and scaling Docker containers across virtual machines or serverless compute.',
    category: 'Cloud',
    aliases: ['Amazon ECS', 'AWS ECS'],
  },
  RDS: {
    term: 'RDS',
    name: 'Relational Database Service',
    definition:
      'Managed relational database service automating provisioning, storage scaling, backups, and patching for engines such as PostgreSQL and MySQL.',
    category: 'Cloud',
    aliases: ['Amazon RDS', 'AWS RDS'],
  },
  VPC: {
    term: 'VPC',
    name: 'Virtual Private Cloud',
    definition:
      'A logically isolated virtual network partition inside a public cloud where engineers control IP ranges, subnets, route tables, and security groups.',
    category: 'Cloud',
    aliases: ['Virtual Private Cloud', 'AWS VPC', 'VPCs'],
  },
  CloudFront: {
    term: 'CloudFront',
    name: 'Amazon CloudFront',
    definition:
      'Global content delivery network (CDN) that delivers static assets and APIs at low latency with edge caching and Origin Access Control.',
    category: 'Cloud',
    aliases: ['Amazon CloudFront', 'AWS CloudFront'],
  },
  MRAP: {
    term: 'MRAP',
    name: 'Multi-Region Access Point',
    definition:
      'A global S3 endpoint that dynamically routes client requests across multiple regions using network acceleration for lowest latency.',
    category: 'Cloud',
    aliases: ['Multi-Region Access Point', 'S3 MRAP'],
  },

  // Networking
  DNS: {
    term: 'DNS',
    name: 'Domain Name System',
    definition:
      'The distributed hierarchical naming system that translates human-readable hostnames into IP addresses and directs mail routing via MX records.',
    category: 'Networking',
    aliases: ['Domain Name System'],
  },
  BGP: {
    term: 'BGP',
    name: 'Border Gateway Protocol',
    definition:
      'The exterior gateway routing protocol that manages how packets are routed across autonomous systems (AS) forming the backbone of the Internet.',
    category: 'Networking',
    aliases: ['Border Gateway Protocol'],
  },
  CDN: {
    term: 'CDN',
    name: 'Content Delivery Network',
    definition:
      'A geographically distributed network of edge proxy servers that caches and serves web assets close to end-users to reduce latency and origin load.',
    category: 'Networking',
    aliases: ['Content Delivery Network'],
  },
  CIDR: {
    term: 'CIDR',
    name: 'Classless Inter-Domain Routing',
    definition:
      'A flexible IP address allocation and routing method using prefix-length slash notation (e.g. 10.0.0.0/16) to specify subnet masks.',
    category: 'Networking',
    aliases: ['Classless Inter-Domain Routing'],
  },
  MTU: {
    term: 'MTU',
    name: 'Maximum Transmission Unit',
    definition:
      'The largest physical packet size in bytes that a network interface or link can transmit without IP fragmentation (standard Ethernet: 1500).',
    category: 'Networking',
    aliases: ['Maximum Transmission Unit'],
  },
  VLAN: {
    term: 'VLAN',
    name: 'Virtual Local Area Network',
    definition:
      'An isolated broadcast domain partitioned at Layer 2 of a switched network using IEEE 802.1Q tag headers.',
    category: 'Networking',
    aliases: ['Virtual LAN'],
  },
  NAT: {
    term: 'NAT',
    name: 'Network Address Translation',
    definition:
      'A networking technique that maps a private IP address space onto a public IP address by rewriting packet headers during gateway routing.',
    category: 'Networking',
    aliases: ['Network Address Translation', 'NAT Gateway'],
  },
  IPv4: {
    term: 'IPv4',
    name: 'Internet Protocol Version 4',
    definition:
      'The fourth revision of the Internet Protocol using 32-bit addresses (e.g. 192.0.2.1), routed via DNS A records across packet-switched networks.',
    category: 'Networking',
    aliases: ['Internet Protocol version 4'],
  },
  IPv6: {
    term: 'IPv6',
    name: 'Internet Protocol Version 6',
    definition:
      'The successor Internet Protocol standard utilizing 128-bit hexadecimal addresses (routed via DNS AAAA records) to solve IPv4 exhaustion.',
    category: 'Networking',
    aliases: ['Internet Protocol version 6'],
  },
  ASN: {
    term: 'ASN',
    name: 'Autonomous System Number',
    definition:
      'A globally unique identifier assigned to an Autonomous System so its routers can exchange exterior routing information via BGP.',
    category: 'Networking',
    aliases: ['Autonomous System Number', 'ASNs'],
  },

  // Security
  TLS: {
    term: 'TLS',
    name: 'Transport Layer Security',
    definition:
      'Cryptographic protocol providing mutual authentication, confidentiality, and data integrity for communications over computer networks.',
    category: 'Security',
    aliases: ['Transport Layer Security', 'SSL/TLS'],
  },
  SSL: {
    term: 'SSL',
    name: 'Secure Sockets Layer',
    definition:
      'The predecessor cryptographic protocol to TLS for encrypting network communications; still widely referenced as an umbrella term for TLS certificates.',
    category: 'Security',
    aliases: ['Secure Sockets Layer'],
  },
  IAM: {
    term: 'IAM',
    name: 'Identity & Access Management',
    definition:
      'A security framework of role-based and policy-based controls governing which identities (users, services, or roles) can access resources.',
    category: 'Security',
    aliases: ['Identity and Access Management', 'AWS IAM'],
  },
  SPF: {
    term: 'SPF',
    name: 'Sender Policy Framework',
    definition:
      'An email authentication standard allowing domain owners to publish DNS records specifying mail servers authorized to send on their behalf.',
    category: 'Security',
    aliases: ['Sender Policy Framework'],
  },
  DKIM: {
    term: 'DKIM',
    name: 'DomainKeys Identified Mail',
    definition:
      'An email authentication standard using asymmetric public-key cryptography to verify sender domain identity and prevent in-transit tampering.',
    category: 'Security',
    aliases: ['DomainKeys Identified Mail'],
  },
  DMARC: {
    term: 'DMARC',
    name: 'Domain-based Message Authentication & Conformance',
    definition:
      'An email policy framework leveraging SPF and DKIM validation results to instruct receiving mail servers how to handle unauthenticated messages.',
    category: 'Security',
    aliases: ['Domain-based Message Authentication, Reporting, and Conformance'],
  },
  DDoS: {
    term: 'DDoS',
    name: 'Distributed Denial of Service',
    definition:
      'A coordinated attack in which multiple systems flood a target network, router, or server with traffic to exhaust bandwidth or compute capacity.',
    category: 'Security',
    aliases: ['Distributed Denial of Service'],
  },
  RPKI: {
    term: 'RPKI',
    name: 'Resource Public Key Infrastructure',
    definition:
      'A cryptographic security framework binding IP address prefixes to authorized Autonomous System Numbers (ASNs) to prevent BGP route hijacks.',
    category: 'Security',
    aliases: ['Resource Public Key Infrastructure'],
  },
  SigV4: {
    term: 'SigV4',
    name: 'AWS Signature Version 4',
    definition:
      'Cryptographic request signing protocol that authenticates HTTP requests using HMAC-SHA256 signatures derived from credentials and request metadata.',
    category: 'Security',
    aliases: ['Signature Version 4'],
  },
  SigV4A: {
    term: 'SigV4A',
    name: 'AWS Signature Version 4 Asymmetric',
    definition:
      'Asymmetric request signing protocol using elliptic-curve key pairs to authenticate multi-region requests across distributed endpoints.',
    category: 'Security',
    aliases: ['Signature Version 4A'],
  },

  // Storage
  ZFS: {
    term: 'ZFS',
    name: 'Zettabyte File System',
    definition:
      'An enterprise combined file system and logical volume manager featuring copy-on-write, end-to-end checksumming, snapshots, and software RAID.',
    category: 'Storage',
    aliases: ['OpenZFS'],
  },
  NVMe: {
    term: 'NVMe',
    name: 'Non-Volatile Memory Express',
    definition:
      'An open logical-device interface specification engineered for solid-state storage over PCIe buses, maximizing parallel I/O queues.',
    category: 'Storage',
    aliases: ['NVMe SSD'],
  },
  IOPS: {
    term: 'IOPS',
    name: 'Input/Output Operations Per Second',
    definition:
      'A standard storage performance benchmark measuring how many individual read or write operations a drive or pool can complete per second.',
    category: 'Storage',
    aliases: ['Input/Output Operations Per Second'],
  },
  SQL: {
    term: 'SQL',
    name: 'Structured Query Language',
    definition:
      'The standardized domain-specific language engineered for querying, defining, and updating relational databases.',
    category: 'Storage',
    aliases: ['Structured Query Language'],
  },

  // Hardware
  CPU: {
    term: 'CPU',
    name: 'Central Processing Unit',
    definition:
      'The primary processor in a computer system that fetches, decodes, and executes machine instructions, arithmetic logic, and I/O control.',
    category: 'Hardware',
    aliases: ['Central Processing Unit', 'CPUs'],
  },
  RAM: {
    term: 'RAM',
    name: 'Random Access Memory',
    definition:
      'High-speed volatile system memory providing low-latency read and write access for active applications and operating system processes.',
    category: 'Hardware',
    aliases: ['Random Access Memory'],
  },
  PCIe: {
    term: 'PCIe',
    name: 'Peripheral Component Interconnect Express',
    definition:
      'High-speed serial expansion bus standard connecting high-bandwidth peripherals such as NVMe SSDs, network adapters, and HBAs to the CPU.',
    category: 'Hardware',
    aliases: ['PCI Express'],
  },
  HBA: {
    term: 'HBA',
    name: 'Host Bus Adapter',
    definition:
      'A dedicated expansion controller that interfaces a host server directly to storage drives (SAS/SATA/NVMe) without hardware RAID abstraction.',
    category: 'Hardware',
    aliases: ['Host Bus Adapter', 'HBAs'],
  },

  // Virtualization
  KVM: {
    term: 'KVM',
    name: 'Kernel-based Virtual Machine',
    definition:
      'A virtualization module built into the Linux kernel that turns the host kernel into a hardware-assisted Type-1 hypervisor.',
    category: 'Virtualization',
    aliases: ['Kernel-based Virtual Machine'],
  },
  LXC: {
    term: 'LXC',
    name: 'Linux Containers',
    definition:
      'OS-level virtualization technology providing lightweight, isolated Linux user spaces using kernel cgroups and namespaces.',
    category: 'Virtualization',
    aliases: ['Linux Containers'],
  },

  // DevOps
  'CI/CD': {
    term: 'CI/CD',
    name: 'Continuous Integration & Continuous Delivery',
    definition:
      'Automation pipeline practice that compiles, tests, and deploys software changes reliably across staging and production environments.',
    category: 'DevOps',
    aliases: ['Continuous Integration', 'Continuous Delivery'],
  },
  IaC: {
    term: 'IaC',
    name: 'Infrastructure as Code',
    definition:
      'The practice of provisioning and managing infrastructure declaratively through version-controlled configuration files rather than manual clicks.',
    category: 'DevOps',
    aliases: ['Infrastructure as Code'],
  },
  Terraform: {
    term: 'Terraform',
    name: 'HashiCorp Terraform',
    definition:
      'An Infrastructure as Code (IaC) tool that provisions, manages, and versions cloud and on-premises resources declaratively.',
    category: 'DevOps',
    aliases: ['OpenTofu'],
  },
  K8s: {
    term: 'K8s',
    name: 'Kubernetes',
    definition:
      'An open-source container orchestration system for automating deployment, self-healing, service discovery, and scaling of containerized workloads.',
    category: 'DevOps',
    aliases: ['Kubernetes'],
  },
  API: {
    term: 'API',
    name: 'Application Programming Interface',
    definition:
      'A formal contract of endpoints, protocols, and data schemas enabling software services to exchange commands and state predictably.',
    category: 'DevOps',
    aliases: ['Application Programming Interface'],
  },
  CLI: {
    term: 'CLI',
    name: 'Command-Line Interface',
    definition:
      'A text-based user interface that processes terminal commands to interact directly with programs, operating systems, and cloud APIs.',
    category: 'DevOps',
    aliases: ['Command Line Interface'],
  },
  YAML: {
    term: 'YAML',
    name: "YAML Ain't Markup Language",
    definition:
      'A human-readable, indentation-sensitive data serialization format widely used for configuration files, manifests, and CI/CD pipelines.',
    category: 'DevOps',
    aliases: ["YAML Ain't Markup Language"],
  },

  // Architecture & Reliability
  AST: {
    term: 'AST',
    name: 'Abstract Syntax Tree',
    definition:
      'A tree data structure representing the syntactic hierarchy of source code or markup, used by compilers, linters, and rehype plugins.',
    category: 'Architecture',
    aliases: ['Abstract Syntax Tree'],
  },
  SSG: {
    term: 'SSG',
    name: 'Static Site Generation',
    definition:
      'A web architecture where HTML pages, styles, and scripts are pre-built at compile time, eliminating per-request server rendering.',
    category: 'Architecture',
    aliases: ['Static Site Generation'],
  },
  SSR: {
    term: 'SSR',
    name: 'Server-Side Rendering',
    definition:
      'A web rendering architecture where pages are dynamically generated by an application server on demand for each incoming HTTP request.',
    category: 'Architecture',
    aliases: ['Server-Side Rendering'],
  },
  TTFB: {
    term: 'TTFB',
    name: 'Time to First Byte',
    definition:
      'A latency metric measuring elapsed time from client connection initiation to receiving the first byte of the server response.',
    category: 'Reliability',
    aliases: ['Time to First Byte'],
  },
  SRE: {
    term: 'SRE',
    name: 'Site Reliability Engineering',
    definition:
      'An engineering discipline applying software engineering practices to operations to build scalable, observable, self-healing systems.',
    category: 'Reliability',
    aliases: ['Site Reliability Engineering'],
  },
};

export default STARTER_TECH_TERMS;
