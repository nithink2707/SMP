export type EducationIconType =
  | 'bitcoin'
  | 'question'
  | 'warning'
  | 'money'
  | 'chart'
  | 'percent'
  | 'nft'
  | 'airdrop'
  | 'doc'
  | 'link';

export interface EducationResourceGroup {
  category: string;
  subgroups?: {
    label: string;
    links: { name: string; url: string }[];
  }[];
  links?: { name: string; url: string }[];
}

export interface EducationBlock {
  type: 'paragraph' | 'heading' | 'list' | 'video' | 'walletCard' | 'resources';
  text?: string;
  items?: { title?: string; body: string }[];
  videoUrl?: string;
  videoTitle?: string;
  walletName?: string;
  groups?: EducationResourceGroup[];
}

export interface EducationPage {
  id: string;
  title: string;
  icon: EducationIconType;
  lastUpdated: string;
  blocks: EducationBlock[];
}

export const EDUCATION_PAGES: EducationPage[] = [
  {
    id: 'understanding-crypto',
    title: 'Understanding Crypto',
    icon: 'bitcoin',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'To understand crypto and all its activities such as trading, mining, work, etc, we should first understand what it really is at its core and why it is safe for a teenager to explore making money on it.',
      },
      {
        type: 'paragraph',
        text: 'Cryptocurrency is a digital currency stored on a blockchain, and blockchains are chains of data on the internet secured by cryptography. Every activity and transaction on any blockchain is recorded publicly on the blockchain providing transparency yet keeping its security.',
      },
      {
        type: 'paragraph',
        text: 'Cryptocurrency itself is completely decentralized, meaning it isn’t regulated by any governing authority. However, it can still be exchanged via centralized or decentralized platforms.',
      },
      {
        type: 'paragraph',
        text: 'The video below should give you a clear understanding of what Crypto is:',
      },
      {
        type: 'video',
        videoUrl: 'https://iframely.net/MitKfDl',
        videoTitle: 'What is Cryptocurrency and How Does it Work? - Explains 101',
      },
    ],
  },
  {
    id: 'stepping-into-web3-defi',
    title: 'Stepping into Web3/DeFi',
    icon: 'bitcoin',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'As you step into crypto, you will hear terms like Web3 and DeFi (Decentralized Finance). While centralized exchanges (CEXs) like Binance act as intermediaries that hold your funds and require KYC, decentralized exchanges (DEXs) like Uniswap on Ethereum or Jupiter on Solana let you trade directly from your own wallet without intermediaries.',
      },
      {
        type: 'paragraph',
        text: 'Web3 refers to the decentralized internet built on blockchains where users own their data, assets, and identity through cryptographic wallets rather than relying on centralized platforms.',
      },
      {
        type: 'video',
        videoUrl: 'https://iframely.net/ERLFEtf',
        videoTitle: 'Stepping into Web3 and DeFi',
      },
    ],
  },
  {
    id: 'how-do-i-start-this',
    title: 'How do I start this?',
    icon: 'question',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'heading',
        text: 'Step 1: Create a Decentralized Wallet',
      },
      {
        type: 'paragraph',
        text: 'To interact with Web3 and DeFi, you need a non-custodial wallet where you control your own private keys and seed phrase. Depending on the ecosystem you want to explore:',
      },
      {
        type: 'list',
        items: [
          { title: 'Ethereum & EVM Chains', body: 'Metamask' },
          { title: 'Solana', body: 'Phantom, Solflare, Jupiter Wallet' },
          { title: 'Bitcoin', body: 'Exaverse Wallet' },
        ],
      },
      {
        type: 'walletCard',
        walletName: 'Phantom',
      },
      {
        type: 'heading',
        text: 'Step 2: Join Crypto Social Media',
      },
      {
        type: 'paragraph',
        text: 'Most alpha, project updates, community calls, and opportunities happen on Discord, X (Twitter), and Telegram. Creating accounts on these platforms and following reputable builders is essential for staying updated.',
      },
    ],
  },
  {
    id: 'is-it-safe-and-legal-risks',
    title: 'Is it safe & legal? (Risks)',
    icon: 'warning',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'Using decentralized blockchains on-chain does not have age restrictions—anyone with an internet connection and a wallet can interact with DeFi protocols. Centralized exchanges (CEXs), however, typically require you to be 18+ and complete KYC verification.',
      },
      {
        type: 'paragraph',
        text: 'A common misconception is that cryptocurrency is illegal. In most countries, holding and trading crypto is legal, though tax and regulatory rules vary by jurisdiction.',
      },
      {
        type: 'paragraph',
        text: 'The biggest risk in Web3 is scams, phishing links, and rug pulls. Never share your seed phrase with anyone, always verify URLs before connecting your wallet, and never risk money you cannot afford to lose.',
      },
    ],
  },
  {
    id: 'major-money-opportunities',
    title: 'Major Money Opportunities',
    icon: 'money',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'There are several major ways people earn and build wealth in the crypto ecosystem:',
      },
      {
        type: 'list',
        items: [
          { title: 'Memecoin Trading', body: 'High-risk, high-reward short-term trading on chains like Solana.' },
          { title: 'NFT Trading', body: 'Buying, flipping, and collecting digital assets and community passes.' },
          { title: 'Airdrops', body: 'Earning free tokens by testing and using new protocols early.' },
          { title: 'DeFi & Yields', body: 'Earning passive yield through staking, lending, and liquidity pools.' },
          { title: 'Freebies & Community Bounties', body: 'Contributing to DAOs, creating content, and completing community quests.' },
        ],
      },
    ],
  },
  {
    id: 'trading',
    title: 'Trading',
    icon: 'chart',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'Crypto trading generally falls into two categories: Spot trading (buying and selling actual tokens) and Futures & Margin trading (trading with leverage, which carries higher liquidation risk).',
      },
      {
        type: 'paragraph',
        text: 'Centralized exchanges match buyers and sellers using orderbooks, while decentralized exchanges (DEXs) use Automated Market Makers (AMMs) powered by liquidity pools.',
      },
      {
        type: 'video',
        videoUrl: 'https://iframely.net/DCnHorD',
        videoTitle: 'What is a Liquidity Pool in Crypto? (Animated) - Whiteboard Crypto',
      },
    ],
  },
  {
    id: 'staking-and-yields',
    title: 'Staking & Yields',
    icon: 'percent',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'Staking involves locking up your cryptocurrency to help secure a Proof-of-Stake network in exchange for staking rewards.',
      },
      {
        type: 'paragraph',
        text: 'Yield Farming takes this further by lending assets or providing liquidity to DeFi protocols to earn interest and token incentives. On Solana, popular platforms for staking and yield strategies include Kamino Finance, MarginFi, and Meteora.',
      },
    ],
  },
  {
    id: 'nfts',
    title: 'NFTs',
    icon: 'nft',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'NFTs (Non-Fungible Tokens) are unique digital assets recorded on a blockchain, representing art, collectibles, memberships, or in-game items.',
      },
      {
        type: 'video',
        videoUrl: 'https://iframely.net/YH09fBe',
        videoTitle: 'Understanding NFTs',
      },
      {
        type: 'paragraph',
        text: 'Notable NFT collections in the ecosystem include:',
      },
      {
        type: 'list',
        items: [
          { body: 'Degods' },
          { body: 'Mad Lads' },
          { body: 'The Henchmen' },
        ],
      },
    ],
  },
  {
    id: 'airdrops-and-freebies',
    title: 'Airdrops & Freebies',
    icon: 'airdrop',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'Airdrops are distributions of free tokens by blockchain projects to reward early adopters, users, and community contributors.',
      },
      {
        type: 'list',
        items: [
          { body: 'Join and test new dApps early before they launch a token.' },
          { body: 'Participate in governance votes, Discord communities, and social quests.' },
        ],
      },
    ],
  },
  {
    id: 'daos-and-governance',
    title: 'DAOs and Governance',
    icon: 'doc',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'heading',
        text: 'What is a DAO?',
      },
      {
        type: 'paragraph',
        text: 'A DAO (Decentralized Autonomous Organization) is an internet-native organization governed by smart contracts and its community members rather than a centralized CEO or board of directors.',
      },
      {
        type: 'heading',
        text: 'Why do DAOs exist?',
      },
      {
        type: 'paragraph',
        text: 'Unlike traditional organizations with top-down hierarchies and opaque finances, DAOs enable transparent treasuries, open participation, and global coordination without requiring members to trust a central intermediary.',
      },
      {
        type: 'heading',
        text: 'How Does Governance Work?',
      },
      {
        type: 'paragraph',
        text: 'Governance typically follows a three-step cycle: Proposal (a member submits an idea) → Voting (token or tier holders vote on-chain or via Snapshot/Realms) → Execution (approved proposals are executed by smart contracts or multisigs).',
      },
    ],
  },
  {
    id: 'resources',
    title: 'Resources',
    icon: 'link',
    lastUpdated: 'Last updated 1 year ago',
    blocks: [
      {
        type: 'paragraph',
        text: 'Curated Solana ecosystem tools and platforms across every major category:',
      },
      {
        type: 'resources',
        groups: [
          {
            category: 'Trading',
            links: [
              { name: 'Jupiter (jup.ag)', url: 'https://jup.ag' },
              { name: 'Ape Pro (ape.pro)', url: 'https://ape.pro' },
              { name: 'Axiom (axiom.trade/discover)', url: 'https://axiom.trade/discover' },
              { name: 'Birdeye (birdeye.so)', url: 'https://birdeye.so' },
              { name: 'DEX Screener (dexscreener.com)', url: 'https://dexscreener.com' },
            ],
          },
          {
            category: 'Staking & Yields',
            links: [
              { name: 'Rain.fi (rain.fi)', url: 'https://rain.fi' },
              { name: 'Kamino Finance (app.kamino.finance)', url: 'https://app.kamino.finance' },
              { name: 'Meteora (meteora.ag)', url: 'https://meteora.ag' },
              { name: 'DeFiTuna (defituna.com)', url: 'https://defituna.com' },
            ],
          },
          {
            category: 'NFTs',
            subgroups: [
              {
                label: 'Marketplaces',
                links: [
                  { name: 'Tensor (tensor.trade)', url: 'https://tensor.trade' },
                  { name: 'Magic Eden (magiceden.io)', url: 'https://magiceden.io' },
                  { name: 'Solsniper (solsniper.xyz)', url: 'https://solsniper.xyz' },
                  { name: 'Sharky.fi (sharky.fi)', url: 'https://sharky.fi' },
                ],
              },
              {
                label: 'Launchpads',
                links: [
                  { name: 'LaunchMyNFT (launchmynft.io)', url: 'https://launchmynft.io' },
                ],
              },
            ],
          },
          {
            category: 'Airdrops & Freebies',
            links: [
              { name: 'Jussy World (x.com/jussy_world)', url: 'https://x.com/jussy_world' },
              { name: 'Engages (engages.io)', url: 'https://engages.io' },
            ],
          },
          {
            category: 'DAOs and Governance',
            links: [
              { name: 'Squads (app.squads.so/create-squad)', url: 'https://app.squads.so/create-squad' },
              { name: 'Realms (app.realms.today/realms)', url: 'https://app.realms.today/realms' },
            ],
          },
        ],
      },
    ],
  },
];
