import { Activity, Team, User, Workout } from '../models/index.js';
import { Types } from 'mongoose';

class ServiceError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && /^[\da-f]{24}$/i.test(value);
}

function nonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new ServiceError(`${field} is required`, 400);
  }
  return value.trim();
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw new ServiceError('Activity details are required', 400);
  const { userId, teamId } = input;
  const type = nonEmptyString(input.type, 'Activity type');
  const minutes = input.minutes;
  if (!isObjectId(userId) || !isObjectId(teamId)) {
    throw new ServiceError('Valid userId and teamId are required', 400);
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) {
    throw new ServiceError('Minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([
    User.findById(userId).select('_id'),
    Team.findById(teamId).select('_id'),
  ]);
  if (!user || !team) throw new ServiceError('The specified user or team does not exist', 404);

  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw new ServiceError('Team details are required', 400);
  const name = nonEmptyString(input.name, 'Team name');
  const mascot = nonEmptyString(input.mascot, 'Team mascot');
  const members = input.members ?? [];
  if (!Array.isArray(members) || !members.every(isObjectId)) {
    throw new ServiceError('Members must be an array of valid user IDs', 400);
  }

  const memberIds = [...new Set(members)].map((memberId) => new Types.ObjectId(memberId));
  if (memberIds.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: memberIds } });
    if (existingMembers !== memberIds.length) {
      throw new ServiceError('One or more team members do not exist', 404);
    }
  }

  const team = await Team.create({ name, mascot, members: memberIds });
  return team.toObject();
}

export async function getLeaderboard() {
  const [teams, activityTotals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(activityTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));
  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

function focusFromActivity(type: string): string {
  const normalizedType = type.toLowerCase();
  if (normalizedType === 'run' || normalizedType === 'cycle' || normalizedType === 'cycling') return 'endurance';
  if (normalizedType === 'walk' || normalizedType === 'walking') return 'mobility';
  return normalizedType;
}

export async function suggestWorkouts(userEmail: string) {
  const normalizedEmail = userEmail.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).lean();
  if (!user) throw new ServiceError('No user found for that email address', 404);

  const [recentActivities, workouts] = await Promise.all([
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(1).lean(),
    Workout.find().lean(),
  ]);
  const activity = recentActivities[0];
  const goalFocus = user.fitnessGoal.toLowerCase();
  const activityFocus = activity ? focusFromActivity(activity.type) : undefined;
  const focus = workouts.some((workout) => workout.focus.toLowerCase() === goalFocus)
    ? goalFocus
    : activityFocus ?? goalFocus;

  return workouts
    .map((workout) => ({
      ...workout,
      reason: workout.focus.toLowerCase() === focus
        ? activity && activityFocus === focus
          ? `Recommended based on your ${activity.type} activity and ${user.fitnessGoal} goal.`
          : `Recommended to support your ${user.fitnessGoal} fitness goal.`
        : `A ${workout.focus} workout to complement your fitness goal.`,
    }))
    .sort((left, right) => {
      const leftMatches = left.focus.toLowerCase() === focus ? 1 : 0;
      const rightMatches = right.focus.toLowerCase() === focus ? 1 : 0;
      return rightMatches - leftMatches || left.title.localeCompare(right.title);
    });
}

export { User };
