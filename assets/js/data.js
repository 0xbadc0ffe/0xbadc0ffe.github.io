/* ==========================================================================
   Site Content Data — Michele Viscione
   Edit this file to easily add new papers, affiliations, or blog posts!
   ========================================================================== */

window.SITE_DATA = {
  profile: {
    name: 'Michele Viscione',
    // Char-code split contact address (assembled only on user interaction to deter scrapers)
    contactParts: {
      u: [109, 118, 105, 115, 99, 105, 111, 110, 101],
      d: [101, 116, 104, 122],
      t: [99, 104],
    },
    portrait: 'assets/img/profile.webp',
    eyebrow: 'PhD Student in NeuroAI · Zurich, Switzerland',
    rolePrefix: 'Doctoral Researcher at ',
    labName: 'Grewe Lab',
    labProfileUrl: 'https://grewelab.org/team/michele-viscione',
    labHomeUrl: 'https://grewelab.org',
    institution: 'Institute of Neuroinformatics (ETH Zurich & UZH)',
    bio:
      "ETH doctoral student in NeuroAI, working at the intersection of AI, neuroscience, learning theory, and complex systems. I'm interested in understanding intelligence across biological and artificial systems: how they learn, represent information, reason, and generalize.",
    socials: [
      {
        id: 'email',
        label: 'Email',
        action: 'compose-email',
        external: false,
      },
      {
        id: 'scholar',
        label: 'Google Scholar',
        href: 'https://scholar.google.com/citations?view_op=list_works&hl=it&user=z9TxNXUAAAAJ',
        external: true,
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/michele-viscione-a766a3216/',
        external: true,
      },
      {
        id: 'github',
        label: 'GitHub',
        href: 'https://github.com/0xbadc0ffe',
        external: true,
      },
      {
        id: 'lab',
        label: 'Grewe Lab',
        href: 'https://grewelab.org/team/michele-viscione',
        external: true,
      },
    ],
  },

  researchQuestions: [
    {
      num: '01',
      title: 'How do we learn?',
      body:
        'What can biological and artificial neural networks teach us about learning, representation, and generalization?',
    },
    {
      num: '02',
      title: 'How do we reason?',
      body:
        'What makes human reasoning different from AI, and can we build more capable AI by drawing inspiration from human planning and abstract reasoning?',
    },
    {
      num: '03',
      title: 'What is intelligence?',
      body:
        'Can AI help us understand the brain, and can studying biological cognition help us build better artificial intelligence?',
    },
  ],

  collaborationNote:
    'If you are a student looking for a research project or simply interested in working together, feel free to get in touch.',

  // Publications shown strictly in inverse chronological order (latest & most relevant first)
  publications: [
    {
      id: 'storage-compression',
      title: 'Learning (and Forgetting) as Storage and Compression',
      authors: null, // Double-blind submission under review
      authorsNote: 'ICLR 2027 Submission · Double-blind review',
      venue: 'ICLR 2027',
      status: 'Under Review',
      year: '2027',
      badgeTone: 'warm',
      primaryUrl: 'https://openreview.net/forum?id=USw9ykuPYE',
      links: [
        { label: 'OpenReview', url: 'https://openreview.net/forum?id=USw9ykuPYE' },
      ],
      topics: ['Learning Theory', 'Continual Learning', 'Generalization'],
      abstractLabel: 'Abstract',
      abstract:
        'Deep neural networks exhibit strong generalization, yet the mechanisms underlying feature learning and its failure under distributional shift (catastrophic forgetting) remain poorly understood. We introduce the Storage, Compression, and Targets (SCT) framework, which unifies neural learning as the interplay between storing associations, compressing representations, and aligning neural activity with local targets. We show that classical credit assignment algorithms, including backpropagation, predictive coding, and target propagation, can be formulated as specific instances of SCT rules. Through this lens, we identify compression as a primary driver of feature learning, show how the same mechanism drives forgetting, prove conditions for preventing task degradation, and derive a replay-based correction mechanism that improves retention and sample efficiency in class-incremental learning.',
    },
    {
      id: 'jumpy-planning',
      title: 'Jumpy Planning over Policy Occupancies Improves Online Goal-Conditioned RL',
      authors: null, // Double-blind submission under review
      authorsNote: 'ICLR 2027 Submission · Double-blind review',
      venue: 'ICLR 2027',
      status: 'Under Review',
      year: '2027',
      badgeTone: 'warm',
      primaryUrl: 'https://openreview.net/forum?id=LS5vJts4So',
      links: [
        { label: 'OpenReview', url: 'https://openreview.net/forum?id=LS5vJts4So' },
      ],
      topics: ['Reinforcement Learning', 'Planning', 'Temporal Abstraction'],
      abstractLabel: 'Abstract',
      abstract:
        'Online goal-conditioned reinforcement learning aims to learn a single policy for many goals, but sparse feedback makes long-horizon behaviors difficult to discover from interaction alone. We introduce Online Geometric Policy Composition (OGPC), which plans over short subgoal sequences to guide exploration while learning both the policy and its world model online from scratch. OGPC uses a Geometric Horizon Model to predict which states the policy reaches while pursuing each subgoal, chaining these predictions to evaluate candidate sequences with a learned conditional success estimator. Across nine JaxGCRL tasks, including high-dimensional Humanoid environments, OGPC improves sample efficiency and final performance over depth-scaled Contrastive RL, with gains persisting even without planning at evaluation.',
    },
    {
      id: 'hmm-rnn-mech-interp',
      title: 'Mechanistic Interpretability of RNNs emulating Hidden Markov Models',
      authors: [
        'Elia Torre',
        'Michele Viscione',
        'Lucas Pompe',
        'Benjamin F. Grewe',
        'Valerio Mante',
      ],
      venue: 'NeurIPS 2025',
      year: '2025',
      badgeTone: 'accent',
      primaryUrl: 'https://arxiv.org/abs/2510.25674',
      links: [
        { label: 'arXiv', url: 'https://arxiv.org/abs/2510.25674' },
        {
          label: 'NeurIPS Poster',
          url: 'https://neurips.cc/virtual/2025/loc/san-diego/poster/116348',
        },
        { label: 'Code', url: 'https://github.com/EliaTorre/hmmrnn' },
      ],
      topics: ['Mechanistic Interpretability', 'NeuroAI', 'RNNs'],
      abstractLabel: 'Overview',
      abstract:
        'Investigates how continuous-state recurrent neural networks internally implement the discrete, stochastic transition dynamics of Hidden Markov Models. Through reverse-engineering from global state-space geometry down to single-neuron connectivity, we uncover noise-sustained dynamics along closed orbits, slow-fast transition regimes, and specialized "kick neurons" operating via stochastic resonance that modularly recombine across diverse HMM topologies.',
    },
    {
      id: 'sym-q',
      title:
        'Interactive Symbolic Regression through Offline Reinforcement Learning: A Co-Design Framework',
      authors: [
        'Yuan Tian',
        'Wenqi Zhou',
        'Michele Viscione',
        'Hao Dong',
        'David S. Kammer',
        'Olga Fink',
      ],
      venue: 'Nature Communications 2025',
      year: '2025',
      badgeTone: 'accent',
      primaryUrl: 'https://www.nature.com/articles/s41467-025-59288-y',
      links: [
        {
          label: 'Nature Communications',
          url: 'https://www.nature.com/articles/s41467-025-59288-y',
        },
        { label: 'arXiv', url: 'https://arxiv.org/abs/2402.05306' },
        { label: 'Code', url: 'https://github.com/EPFL-IMOS/Sym-Q' },
      ],
      topics: ['Symbolic Regression', 'Offline RL', 'AI4Science'],
      abstractLabel: 'Overview',
      abstract:
        'Introduces Sym-Q, an offline reinforcement learning framework for large-scale symbolic regression equipped with an interactive co-design mechanism. By framing equation discovery as sequential decision-making with tree encoders, domain experts can guide and refine candidate expressions with physical priors at any step of inference, delivering strong gains across scientific discovery benchmarks.',
    },
    {
      id: 'meta-digital-twins',
      title: 'A Study on Gradient-based Meta-learning for Robust Deep Digital Twins',
      authors: ['Raffael Theiler', 'Michele Viscione', 'Olga Fink'],
      venue: 'Proc. IMechE / ESREL 2023',
      year: '2023',
      badgeTone: 'neutral',
      primaryUrl: 'https://doi.org/10.3850/978-981-18-8071-1_P473-cd',
      links: [
        {
          label: 'DOI',
          url: 'https://doi.org/10.3850/978-981-18-8071-1_P473-cd',
        },
      ],
      topics: ['Meta-Learning', 'Digital Twins', 'Differentiable Simulation'],
      abstractLabel: 'Overview',
      abstract:
        'Proposes a gradient-based meta-learning framework that leverages end-to-end differentiability through physics simulators to optimize conditional parameter sampling for deep digital twins. Actively shaping the simulation sampling distribution accelerates training, improves sample representativeness, and increases robustness against operational perturbations.',
    },
    {
      id: 'vfl-stock',
      title:
        'Vertically-Advised Federated Learning for Multi-Strategic Stock Predictions through Stochastic Attention-based LSTM',
      authors: [
        'Danilo Menegatti',
        'Emanuele Ciccarelli',
        'Michele Viscione',
        'Alessandro Giuseppi',
      ],
      venue: 'MED 2023 (IEEE)',
      year: '2023',
      badgeTone: 'neutral',
      primaryUrl: 'https://ieeexplore.ieee.org/document/10185757/',
      links: [
        { label: 'IEEE Xplore', url: 'https://ieeexplore.ieee.org/document/10185757/' },
      ],
      topics: ['Federated Learning', 'Attention', 'Time Series'],
      abstractLabel: 'Overview',
      abstract:
        'Develops a vertically-advised federated learning framework combining consensus mechanisms with stochastic attention-based LSTM architectures for multi-strategic financial time-series forecasting while preserving client-side data privacy and mitigating overfitting on noisy signals.',
    },
  ],

  affiliations: [
    {
      id: 'brainjuice',
      name: 'BrainJuice',
      role: 'Founder & President',
      badgeTone: 'warm',
      url: 'https://www.linkedin.com/in/brain-juice-ba6860300/?locale=en',
      linkLabel: 'LinkedIn',
      icon: 'assets/img/affiliations/brainjuice.jpg',
      iconBleed: true,
      description:
        'Association gathering students, researchers and young professionals from AI, neuroscience, psychology, physics, mathematics and other fields. We regularly meet in roundtable discussions on different intelligence topics. Our aim is to promote cross-field confrontations and perform multidisciplinary research on the mechanisms of intelligence. We organize activities and events with relevant figures of our respective fields.',
    },
    {
      id: 'lead-the-future',
      name: 'Lead The Future',
      role: 'Head of Outreach',
      badgeTone: 'accent',
      url: 'https://leadthefuture.tech/team',
      linkLabel: 'Team',
      icon: 'assets/img/affiliations/leadthefuture.svg',
      iconBleed: false,
      description:
        'High-impact mentorship organization empowering ambitious students and young professionals by connecting them with top international mentors across academia, research labs, and technology. As Head of Outreach, I help grow the community, partnerships, and external initiatives.',
    },
    {
      id: 'ais4i',
      name: 'AI Safety 4 Italy',
      role: 'Mentor',
      badgeTone: 'accent',
      url: 'https://www.ais4i.it/mentorship/',
      linkLabel: 'Mentorship',
      icon: 'assets/img/affiliations/ais4i.jpg',
      iconBleed: false,
      description:
        'Italian grassroots community lowering the barrier to entry into AI safety, alignment, and governance. As a mentor, I guide students and researchers on hands-on projects and career orientation in AI safety.',
    },
    {
      id: 'eth-ai-center',
      name: 'ETH AI Center',
      role: 'Affiliate',
      badgeTone: 'neutral',
      url: 'https://ai.ethz.ch/',
      linkLabel: 'Website',
      icon: 'assets/img/affiliations/eth-ai-center.png',
      iconBleed: false,
      description:
        'ETH Zurich’s central hub for artificial intelligence, uniting researchers across departments working on AI foundations, applications, and societal implications to advance trustworthy and interdisciplinary AI research.',
    },
  ],

  about: {
    subtitle: 'My journey before NeuroAI.',
    quote:
      'The real voyage of discovery consists not in seeking new landscapes but in having new eyes.',
    quoteAuthor: 'Marcel Proust',
    paragraphs: [
      'Today I am a PhD student in NeuroAI at the Institute of Neuroinformatics (ETH Zurich and University of Zurich), working in the Grewe Lab under Prof. Benjamin F. Grewe. Following the lab’s closed-loop mission between neuroscience and artificial intelligence, my research investigates how generalization emerges in neural systems, how abstractions form, and how bio-inspired principles of reasoning can advance World Models, reinforcement learning, and large language models.',
      'Before moving to Zurich, I spent my time in Lausanne at EPFL’s IMOS Lab across both a Master’s thesis internship (working on gradient-based meta-learning over differentiable simulators) and a one-year Research Assistant position, where I also collaborated with ETH Zurich on neural symbolic reasoning for AI4Science at scale and led the HPC infrastructure for large-scale experiments.',
      'Earlier, I trained in Rome at Sapienza University, graduating with honors in both Automation & Computer Science (B.Sc.) and Control Engineering (M.Sc.), alongside the Sapienza Honours Programme in differential geometry, algebraic topology, and quantum physics. That foundation in control theory, dynamical systems, complex systems, and statistical mechanics continues to shape how I study biological and artificial intelligence today.',
    ],
  },

  blog: {
    underConstruction: true,
    note:
      'Essays, technical notes, and visual explorations at the intersection of NeuroAI, learning theory, and complex systems are currently brewing. Check back soon, or click the glider above to send a few patterns across the canvas.',
    upcomingTopics: [
      'Storage vs. Compression in Neural Networks',
      'Dynamical Motifs & Mechanistic Interpretability',
      'Temporal Abstraction & Bio-Inspired Planning',
      'Geometry of Generalization',
    ],
    // Future posts can be added here whenever ready:
    // posts: [{ slug: '...', title: '...', date: '2027-01-15', summary: '...', bodyHtml: '...' }]
    posts: [],
  },
};
