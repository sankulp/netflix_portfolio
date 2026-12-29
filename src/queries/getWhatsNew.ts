import datoCMSClient from './datoCMSClient';
import { WhatsNewItem } from '../types';
import { getCardArt } from '../utils/cardArt';

const GET_WHATS_NEW = `
  query {
    allWhatsNews(orderBy: _createdAt_DESC) {
      id
      title
      status
      date
      location
      category
      summary
      coverImage {
        url
      }
      gallery {
        url
      }
      link
    }
  }
`;

export const DEFAULT_WHATS_NEW: WhatsNewItem[] = [
  {
    id: 'iit-bombay-winter-school',
    title: 'IIT Bombay — Winter School',
    status: 'Recent',
    date: 'Winter 2026',
    location: 'IIT Bombay, Mumbai',
    category: 'Winter School',
    summary:
      'Attended an intensive Winter School at IIT Bombay exploring advanced machine learning, deep learning architectures, and research methodologies alongside researchers and faculty from across the country.',
    coverImage: getCardArt('iitb'),
    gallery: [
      getCardArt('iitb'),
    ],
  },
  {
    id: 'iit-delhi-workshop',
    title: 'IIT Delhi — Research Workshop',
    status: 'Recent',
    date: 'Dec 2026',
    location: 'IIT Delhi, New Delhi',
    category: 'Workshop',
    summary:
      'Attended a specialized research workshop at IIT Delhi focused on next-generation AI systems, healthcare applications, and academic collaboration.',
    coverImage: getCardArt('iitd'),
    gallery: [
      getCardArt('iitd'),
    ],
  },
];

export async function getWhatsNew(): Promise<WhatsNewItem[]> {
  try {
    const data = await datoCMSClient.request<{ allWhatsNews: WhatsNewItem[] }>(GET_WHATS_NEW);
    if (data?.allWhatsNews && data.allWhatsNews.length > 0) {
      return data.allWhatsNews;
    }
    return DEFAULT_WHATS_NEW;
  } catch {
    // Model not yet created in DatoCMS — use default curated items seamlessly
    return DEFAULT_WHATS_NEW;
  }
}
