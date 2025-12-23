export interface BlogPost {
    id: string;
    title: string;
    excerpt: string;
    content: string;
    image: string;
    date: string;
    author: string;
    category: string;
}

export const blogPosts: BlogPost[] = [
    {
        id: '1',
        title: 'The Future of Gaming: Beyond 2025',
        excerpt: 'Explore the latest trends in gaming technology, from VR advancements to AI-driven narratives that are reshaping the industry.',
        content: `
      <p>The gaming industry is on the cusp of a major revolution. As we look towards 2025 and beyond, several key technologies are converging to create experiences that were previously unimaginable.</p>
      
      <h3>Virtual Reality 2.0</h3>
      <p>The next generation of VR headsets promises to eliminate motion sickness and provide retinal-resolution visuals. This will allow for truly immersive worlds where players can lose themselves for hours without fatigue.</p>
      
      <h3>AI-Driven Narratives</h3>
      <p>Gone are the days of static dialogue trees. New AI models are enabling dynamic storytelling where NPCs react intelligently to player actions, creating a unique story for every playthrough.</p>
      
      <h3>Cloud Gaming Maturity</h3>
      <p>With 5G and edge computing, high-fidelity gaming will become accessible on any device, anywhere. This democratization of gaming will bring AAA experiences to billions of new players.</p>
    `,
        image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
        date: 'October 15, 2024',
        author: 'Alex Chen',
        category: 'Technology'
    },
    {
        id: '2',
        title: 'Designing Artillery Tycoon: A Post-Mortem',
        excerpt: 'A deep dive into the development process of our latest hit, Artillery Tycoon. Challenges faced, lessons learned, and what comes next.',
        content: `
      <p>Artillery Tycoon was a labor of love for our team at Awful Waffle Studio. It started as a simple concept during a game jam and evolved into our most successful title to date.</p>
      
      <h3>The Core Loop</h3>
      <p>Balancing the economy was our biggest challenge. We went through dozens of iterations to ensure that the progression felt rewarding without becoming a grind. The key was introducing new artillery types at just the right moments.</p>
      
      <h3>Visual Style</h3>
      <p>We opted for a low-poly aesthetic not just for performance, but to give the game a timeless look. This allowed us to focus on gameplay mechanics and particle effects, which really make the explosions pop.</p>
      
      <h3>Community Feedback</h3>
      <p>We couldn't have done it without our community. The beta testers provided invaluable feedback that helped us tune the difficulty and fix critical bugs before launch.</p>
    `,
        image: 'https://images.unsplash.com/photo-1556438064-2d7646166914?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
        date: 'November 2, 2024',
        author: 'Sarah Jenkins',
        category: 'Game Design'
    },
    {
        id: '3',
        title: 'Why We Love Retro Graphics',
        excerpt: 'Pixel art isn’t just nostalgia; it’s a valid art form. efficient, expressive, and timeless. Here is why we choose it for our indie titles.',
        content: `
      <p>In an era of 4K photorealism, why do we stick to pixel art? Is it just nostalgia? Far from it. Pixel art is a deliberate stylistic choice that offers unique advantages.</p>
      
      <h3>Clarity of Design</h3>
      <p>Pixel art forces you to be concise. Every pixel matters. This constraint leads to character designs that are instantly readable and iconic.</p>
      
      <h3>Timelessness</h3>
      <p>3D graphics age poorly. What looks cutting-edge today will look dated in five years. Good pixel art, however, retains its charm indefinitely. Just look at games from the SNES era—they are still beautiful today.</p>
      
      <h3>Imagination</h3>
      <p>By abstracting reality, pixel art invites the player to fill in the gaps with their imagination. This active engagement creates a deeper connection between the player and the game world.</p>
    `,
        image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
        date: 'December 5, 2024',
        author: 'Mike Ross',
        category: 'Art'
    }
];
