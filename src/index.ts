import {
  type CommandsRegistry,
  registerCommand,
  runCommand,
} from './commands/commands';
import {
  handlerFollow,
  handlerFollowing,
  handlerUnfollow,
} from './commands/feed_follows';
import {
  handlerAddFeed,
  handlerFetchFeed,
  handlerGetFeeds,
} from './commands/rss';
import {
  handlerList,
  handlerLogin,
  handlerRegister,
  handlerReset,
} from './commands/users';
import { middlewareLoggedIn } from './middleware/users';

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log('usage: cli <command> [args...]');
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);
  const commandsRegistry: CommandsRegistry = {};

  registerCommand(commandsRegistry, 'login', handlerLogin);
  registerCommand(commandsRegistry, 'register', handlerRegister);
  registerCommand(commandsRegistry, 'reset', handlerReset);
  registerCommand(commandsRegistry, 'users', handlerList);
  registerCommand(commandsRegistry, 'agg', handlerFetchFeed);
  registerCommand(
    commandsRegistry,
    'addfeed',
    middlewareLoggedIn(handlerAddFeed)
  );
  registerCommand(commandsRegistry, 'feeds', handlerGetFeeds);
  registerCommand(
    commandsRegistry,
    'follow',
    middlewareLoggedIn(handlerFollow)
  );
  registerCommand(
    commandsRegistry,
    'following',
    middlewareLoggedIn(handlerFollowing)
  );
  registerCommand(
    commandsRegistry,
    'unfollow',
    middlewareLoggedIn(handlerUnfollow)
  );

  try {
    await runCommand(commandsRegistry, cmdName, ...cmdArgs);
  } catch (err) {
    if (err instanceof Error) {
      console.error(`Error running command ${cmdName}: ${err.message}`);
    } else {
      console.error(`Error running command ${cmdName}: ${err}`);
    }
    process.exit(1);
  }
  process.exit(0);
}

main();
