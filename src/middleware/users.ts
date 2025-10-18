import type { CommandHandler } from 'src/commands/commands';
import type { User } from 'src/commands/rss';
import { getConfigUser } from 'src/config';
import { getUser } from 'src/lib/db/queries/users';

type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void> | void;

type MiddlewareLoggedIn = (handler: UserCommandHandler) => CommandHandler;

export function middlewareLoggedIn(
  handler: UserCommandHandler
): CommandHandler {
  return async (cmdName: string, ...args: string[]): Promise<void> => {
    const username = getConfigUser();
    if (!username) {
      throw new Error('No user is logged in');
    }

    const user = await getUser(username);
    if (!user.id) {
      throw new Error('User does not exist');
    }

    await handler(cmdName, user, ...args);
  };
}
