import { createContext } from 'svelte';

type NotificationItemContext = {
	getId: () => string;
	getMessage: () => string;
	getSource: () => string | undefined;
};

const [getNotificationItem, setNotificationItem] = createContext<NotificationItemContext>();

export { getNotificationItem, setNotificationItem };
