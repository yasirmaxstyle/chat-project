import { appConfig } from './index.js';

export interface RabbitMQConfig {
  url: string;
  connectionOptions: {
    heartbeat: number;
    reconnect: boolean;
    reconnectDelay: number;
    maxReconnectAttempts: number;
  };
  exchanges: Record<string, ExchangeConfig>;
  queues: Record<string, QueueConfig>;
}

export interface ExchangeConfig {
  name: string;
  type: 'direct' | 'topic' | 'fanout' | 'headers';
  options: {
    durable: boolean;
    autoDelete: boolean;
  };
}

export interface QueueConfig {
  name: string;
  options: {
    durable: boolean;
    exclusive: boolean;
    autoDelete: boolean;
    arguments?: Record<string, any>;
  };
  routingKey?: string;
  exchange?: string;
}

export const rabbitMQConfig: RabbitMQConfig = {
  url: appConfig.rabbitmq.url,
  connectionOptions: {
    heartbeat: 60,
    reconnect: true,
    reconnectDelay: 5000,
    maxReconnectAttempts: 10,
  },
  exchanges: {
    CHAT: {
      name: 'chat.exchange',
      type: 'topic',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
    NOTIFICATIONS: {
      name: 'notifications.exchange',
      type: 'fanout',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
    USER_EVENTS: {
      name: 'user.events.exchange',
      type: 'topic',
      options: {
        durable: true,
        autoDelete: false,
      },
    },
  },
  queues: {
    CHAT_MESSAGES: {
      name: 'chat.messages.queue',
      options: {
        durable: true,
        exclusive: false,
        autoDelete: false,
        arguments: {
          'x-message-ttl': 86400000, // 24 hours
          'x-max-length': 10000,
        },
      },
      routingKey: 'chat.message.*',
      exchange: 'chat.exchange',
    },
    MESSAGE_DELIVERY: {
      name: 'message.delivery.queue',
      options: {
        durable: true,
        exclusive: false,
        autoDelete: false,
      },
      routingKey: 'chat.delivery.*',
      exchange: 'chat.exchange',
    },
    TYPING_EVENTS: {
      name: 'typing.events.queue',
      options: {
        durable: false,
        exclusive: false,
        autoDelete: true,
        arguments: {
          'x-message-ttl': 10000, // 10 seconds
        },
      },
      routingKey: 'chat.typing.*',
      exchange: 'chat.exchange',
    },
    PUSH_NOTIFICATIONS: {
      name: 'push.notifications.queue',
      options: {
        durable: true,
        exclusive: false,
        autoDelete: false,
        arguments: {
          'x-message-ttl': 3600000, // 1 hour
        },
      },
      exchange: 'notifications.exchange',
    },
    EMAIL_NOTIFICATIONS: {
      name: 'email.notifications.queue',
      options: {
        durable: true,
        exclusive: false,
        autoDelete: false,
        arguments: {
          'x-message-ttl': 3600000, // 1 hour
        },
      },
      exchange: 'notifications.exchange',
    },
    USER_PROFILE_UPDATES: {
      name: 'user.profile.updates.queue',
      options: {
        durable: true,
        exclusive: false,
        autoDelete: false,
      },
      routingKey: 'user.profile.*',
      exchange: 'user.events.exchange',
    },
    USER_ACTIVITY: {
      name: 'user.activity.queue',
      options: {
        durable: true,
        exclusive: false,
        autoDelete: false,
      },
      routingKey: 'user.activity.*',
      exchange: 'user.events.exchange',
    },
  },
};

// Message routing keys
export const ROUTING_KEYS = {
  CHAT: {
    MESSAGE_SENT: 'chat.message.sent',
    MESSAGE_DELIVERED: 'chat.message.delivered',
    MESSAGE_READ: 'chat.message.read',
    TYPING_START: 'chat.typing.start',
    TYPING_STOP: 'chat.typing.stop',
    CONVERSATION_CREATED: 'chat.conversation.created',
    CONVERSATION_UPDATED: 'chat.conversation.updated',
  },
  USER: {
    PROFILE_CREATED: 'user.profile.created',
    PROFILE_UPDATED: 'user.profile.updated',
    USER_ONLINE: 'user.activity.online',
    USER_OFFLINE: 'user.activity.offline',
    USER_REGISTERED: 'user.activity.registered',
  },
  NOTIFICATIONS: {
    PUSH: 'notification.push',
    EMAIL: 'notification.email',
    IN_APP: 'notification.in_app',
  },
} as const;

// Message payload interfaces
export interface ChatMessagePayload {
  messageId: string;
  conversationId: string;
  senderId: string;
  recipientIds: string[];
  content?: string;
  type: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface TypingEventPayload {
  conversationId: string;
  userId: string;
  isTyping: boolean;
  timestamp: Date;
}

export interface UserActivityPayload {
  userId: string;
  activity: 'online' | 'offline' | 'registered' | 'profile_updated';
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface NotificationPayload {
  userId: string;
  type: 'message' | 'match' | 'profile_view' | 'horoscope';
  title: string;
  body: string;
  data?: Record<string, any>;
  timestamp: Date;
}