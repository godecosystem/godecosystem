import config from '@repo/eslint-config';
import { globalIgnores } from 'eslint/config';

export default [globalIgnores(['static/godot/']), ...config];
