import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { UserProfile, DayType } from '../store/types';
import { getDayType, getProteinTargetRange, getTodayString } from './cycling';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function cancelAllScheduledNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

function parseHHMM(timeStr: string): { hour: number; minute: number } {
  const [h, m] = timeStr.split(':').map(Number);
  return { hour: h, minute: m ?? 0 };
}

export async function schedulePhaseNotifications(profile: UserProfile) {
  if (Platform.OS === 'web') return;
  if (!profile.notificationsEnabled) return;

  const granted = await requestNotificationPermission();
  if (!granted) return;

  await cancelAllScheduledNotifications();

  // Morning briefing at 8:00am daily
  const today = getTodayString();
  const dayType: DayType = getDayType(profile.startDate, today, profile.cycleMode);
  const targets = getProteinTargetRange(profile.weightKg, dayType);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: dayType === 'anabolic' ? '⚡ Anabolic Day' : '🧘 Autophagic Day',
      body: dayType === 'anabolic'
        ? `Protein target: ${targets.floor}–${targets.ceiling}g. Aim for 3-4g leucine per meal. Train hard today!`
        : `Protein target: ${targets.floor}–${targets.ceiling}g. Keep it moderate to support autophagy.`,
      data: { type: 'morning-briefing' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
    },
  });

  // Pre-workout reminder on anabolic days (30 min before workout time)
  if (profile.workoutTime && dayType === 'anabolic') {
    const { hour, minute } = parseHHMM(profile.workoutTime);
    let preHour = hour;
    let preMin = minute - 30;
    if (preMin < 0) { preMin += 60; preHour -= 1; }
    if (preHour >= 0) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🏋️ Pre-Workout Protein',
          body: `30 min to workout. Have a protein meal with 3-4g leucine. Whey, eggs, or chicken hit the threshold.`,
          data: { type: 'pre-workout' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: preHour,
          minute: preMin,
        },
      });

      // Post-workout (30 min after workout)
      let postHour = hour;
      let postMin = minute + 30;
      if (postMin >= 60) { postMin -= 60; postHour += 1; }
      if (postHour < 24) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '💪 Post-Workout Window',
            body: `Anabolic window open! Get 40-60g protein with 3-4g leucine within the next 30 min.`,
            data: { type: 'post-workout' },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: postHour,
            minute: postMin,
          },
        });
      }
    }
  }

  // Before-sleep reminder
  const bedTime = profile.bedTime ?? '21:00';
  const { hour: bedHour, minute: bedMin } = parseHHMM(bedTime);
  let sleepHour = bedHour;
  let sleepMin = bedMin - 30;
  if (sleepMin < 0) { sleepMin += 60; sleepHour -= 1; }
  if (sleepHour >= 0) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🌙 Pre-Sleep Protein',
        body: dayType === 'anabolic'
          ? `Slow-digesting protein before bed supports overnight muscle repair. Try cottage cheese or casein.`
          : `Check your protein total. Stay within ${targets.floor}–${targets.ceiling}g for autophagy support.`,
        data: { type: 'before-sleep' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: sleepHour,
        minute: sleepMin,
      },
    });
  }
}
