import {
  createUser,
  deleteUsers,
  getUser,
  getUsers,
} from 'src/lib/db/queries/users';
import { setUser, getConfigUser } from '../config';

export async function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <name>`);
  }

  const userName = args[0];

  const user = await getUser(userName);

  if (!user) {
    throw new Error('User does not exist');
  }
  setUser(userName);
  console.log('User switched successfully!');
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error(`usage: ${cmdName} <name>`);
  }

  const name = args[0];

  const newUser = await createUser(name);

  if (!newUser) {
    throw new Error('User already exists');
  }

  setUser(newUser.name);

  console.log(`User has been created: ${newUser.name}`);
}

export async function handlerReset(_cmdName: string, ..._args: string[]) {
  const data = await deleteUsers();
  if (!data) {
    throw new Error('No users were deleted');
  }
  console.log('Sucessfully deleted all users');
}

export async function handlerList(_cmdName: string, ..._args: string[]) {
  const data = await getUsers();
  for (const user of data) {
    let name = `* ${user.name}`;
    if (getConfigUser() === user.name) {
      name += ' (current)';
    }
    console.log(name);
  }
}
