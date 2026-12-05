import type { Quote } from './types';

const QUOTES: Quote[] = [
  {
    text: "To transform Rwanda's education system by empowering teachers and learners with digital skills, innovative approaches, and modern technologies for the future.",
    author: 'Tuyishime Honore (Vision Statement)'
  },
  {
    text: 'Education is the most powerful weapon which you can use to change the world.',
    author: 'Nelson Mandela'
  },
  {
    text: 'Technology will not replace great teachers, but technology in the hands of great teachers can be transformational.',
    author: 'George Couros'
  },
  {
    text: 'The future of education is not in the classroom; it is in the connections we build and the digital tools we harness.',
    author: 'Tuyishime Honore'
  },
  {
    text: 'Every student can learn, just not on the same day, or the same way.',
    author: 'George Evans'
  },
  {
    text: 'The best way to predict the future is to create it.',
    author: 'Peter Drucker'
  },
  {
    text: 'Tell me and I forget. Teach me and I remember. Involve me and I learn.',
    author: 'Benjamin Franklin'
  },
  {
    text: 'The role of a teacher is to create the conditions for invention rather than provide ready-made knowledge.',
    author: 'Seymour Papert'
  },
  {
    text: 'The function of education is to teach one to think intensively and to think critically.',
    author: 'Martin Luther King Jr.'
  },
  {
    text: 'Education is the passport to the future, for tomorrow belongs to those who prepare for it today.',
    author: 'Malcolm X'
  },
  {
    text: 'Technology is best when it brings people together.',
    author: 'Matt Mullenweg'
  },
  {
    text: 'For it is by grace you have been saved, through faith—and this is not from yourselves, it is the gift of God.',
    author: 'Ephesians 2:8'
  },
  {
    text: 'But you will receive power when the Holy Spirit comes on you; and you will be my witnesses in Jerusalem, and in all Judea and Samaria, and to the ends of the earth.',
    author: 'Acts 1:8'
  },
  {
    text: 'Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.',
    author: 'Matthew 28:19'
  }
];

function shuffleQuotes(items: Quote[]): Quote[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function initHeroQuotes(): void {
  const heroContainer = document.getElementById('hero-quote-container');
  const heroText = document.getElementById('hero-quote-text');
  const heroAuthor = document.getElementById('hero-quote-author');

  if (!heroContainer || !heroText || !heroAuthor) return;

  const rotatedQuotes = shuffleQuotes(QUOTES);
  let currentHeroIdx = 0;

  const renderNextQuote = (): void => {
    heroContainer.classList.remove('fade-in');

    window.setTimeout(() => {
      const q = rotatedQuotes[currentHeroIdx];
      heroText.textContent = `“${q.text}”`;
      heroAuthor.textContent = `— ${q.author}`;
      heroContainer.classList.add('fade-in');
      currentHeroIdx = (currentHeroIdx + 1) % rotatedQuotes.length;
    }, 450);
  };

  renderNextQuote();
  window.setInterval(renderNextQuote, 6500);
}
