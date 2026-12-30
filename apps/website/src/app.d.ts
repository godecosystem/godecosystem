declare global {
	namespace App {
		interface Locals {
			user?: {
				roles: readonly string[];
			} | null;
		}
	}
}

export {};
