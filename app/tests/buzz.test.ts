/** Buzzes: every kind has its own, and the switch on Settings turns all of them off. */
import { buzz } from '@/state/buzz';

const mockDone: string[] = [];
const mockDesk = { hasBuzz: true };
jest.mock('@/state/desk', () => ({ getDesk: () => mockDesk }));
jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
  impactAsync: async (style: string) => void mockDone.push(style),
  notificationAsync: async (type: string) => void mockDone.push(type),
  selectionAsync: () => {
    mockDone.push('pick');
    // Not every iPhone can.
    return Promise.reject(new Error('no buzz here'));
  },
}));

const all = () => {
  buzz('pick');
  buzz('tap');
  buzz('hold');
  buzz('done');
  return mockDone.splice(0);
};

test('each kind has its own, and one that fails stays quiet', () => {
  expect(all()).toEqual(['pick', 'light', 'medium', 'success']);
});

test('the switch turns all of them off', () => {
  mockDesk.hasBuzz = false;
  expect(all()).toEqual([]);
});
