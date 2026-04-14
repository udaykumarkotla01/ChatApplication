import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { validateUsername } from '../utils/validation';

const AuthContext = createContext(null);

// Storage keys
const USER_STORAGE_KEY = 'chat_user_session';
const SESSION_KICKED_KEY = 'chat_session_kicked';
const MESSAGES_STORAGE_KEY = 'chat_messages';

// Browser-level storage key (for web) - shared across tabs
const BROWSER_SESSION_KEY = 'chat_browser_session';

// Check if another user is already logged in this browser
const checkBrowserSession = () => {
  if (Platform.OS !== 'web') return null;
  try {
    const session = localStorage.getItem(BROWSER_SESSION_KEY);
    return session ? JSON.parse(session) : null;
  } catch {
    return null;
  }
};

// Set browser session
const setBrowserSession = (user) => {
  if (Platform.OS !== 'web') return;
  try {
    localStorage.setItem(BROWSER_SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore
  }
};

// Clear browser session
const clearBrowserSession = () => {
  if (Platform.OS !== 'web') return;
  try {
    localStorage.removeItem(BROWSER_SESSION_KEY);
  } catch {
    // Ignore
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [logoutReason, setLogoutReason] = useState(null);
  const [messages, setMessages] = useState(new Map());

  // Load persisted session on mount
  useEffect(() => {
    const loadSession = async () => {
      try {
        // Check if user was kicked out in previous session
        const kickedInfo = await AsyncStorage.getItem(SESSION_KICKED_KEY);
        if (kickedInfo) {
          const parsed = JSON.parse(kickedInfo);
          setLogoutReason(parsed.message || 'You were logged out because you signed in from another device.');
          await AsyncStorage.removeItem(SESSION_KICKED_KEY);
        }

        // Load user session
        const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          // Sync browser session for cross-tab consistency
          setBrowserSession(parsedUser);

          // Load persisted messages for this user
          const storedMessages = await AsyncStorage.getItem(`${MESSAGES_STORAGE_KEY}_${parsedUser.username}`);
          if (storedMessages) {
            const parsedMessages = JSON.parse(storedMessages);
            setMessages(new Map(parsedMessages));
          }
        }
      } catch (err) {
        console.error('Error loading session:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSession();
  }, []);


  // Listen for storage changes (for cross-tab login/logout on web)
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleStorageChange = async (event) => {
      if (event.key === BROWSER_SESSION_KEY) {
        if (!event.newValue) {
          // Browser session was cleared in another tab - logout here too
          setUser(null);
          setLogoutReason('You have been logged out from another tab.');
        } else {
          // Another tab logged in - sync the session here too
          const session = JSON.parse(event.newValue);
          if (session && session.username) {
            setUser(session);
            // Also persist to AsyncStorage for consistency
            await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session));
          }
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const login = useCallback(async (username) => {
    setIsLoading(true);
    setError(null);
    setLogoutReason(null);

    const trimmedUsername = username.trim().toLowerCase();

    // Check if any user is already logged in this browser/session
    const existingSession = checkBrowserSession();
    if (existingSession) {
      // Someone is already logged in - show error
      setError('A user is already logged in. Please logout first.');
      setIsLoading(false);
      return false;
    }

    // Also check AsyncStorage to be sure (for non-web platforms)
    try {
      const storedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        setError('A user is already logged in. Please logout first.');
        setIsLoading(false);
        return false;
      }
    } catch (err) {
      console.error('Error checking existing session:', err);
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Clear any previous kicked state
    try {
      await AsyncStorage.removeItem(SESSION_KICKED_KEY);
    } catch (err) {
      // Ignore
    }

    const newUser = {
      id: `user_${Date.now()}`,
      username: trimmedUsername,
      displayName: username.trim(),
      joinedAt: new Date().toISOString(),
    };

    // Persist user to AsyncStorage
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
    } catch (err) {
      console.error('Error saving session:', err);
    }

    // Set browser session (for cross-tab detection on web)
    setBrowserSession(newUser);

    setUser(newUser);
    setIsLoading(false);
    return true;
  }, []);

  const logout = useCallback(async (reason = null, message = null) => {
    // If kicked due to new session elsewhere, login rejected, or auth error, store the reason
    if ((reason === 'session_kicked' || reason === 'auth_error' || reason === 'login_rejected') && message) {
      try {
        await AsyncStorage.setItem(SESSION_KICKED_KEY, JSON.stringify({
          reason,
          message,
          timestamp: new Date().toISOString(),
        }));
      } catch (err) {
        console.error('Error saving kicked state:', err);
      }
      if (reason === 'auth_error') {
        setError(message); // Show as error on login screen
      } else {
        setLogoutReason(message); // Show as alert for kicked or login_rejected
      }
    } else {
      setLogoutReason(null);
    }

    // Clear user session from storage
    try {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
    } catch (err) {
      console.error('Error clearing session:', err);
    }

    // Clear messages for this user
    if (user) {
      try {
        await AsyncStorage.removeItem(`${MESSAGES_STORAGE_KEY}_${user.username}`);
      } catch (err) {
        console.error('Error clearing messages:', err);
      }
    }

    // Clear browser session
    clearBrowserSession();

    setUser(null);
    setMessages(new Map());
    setError(null);
  }, [user]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearLogoutReason = useCallback(() => {
    setLogoutReason(null);
  }, []);

  // Save messages to AsyncStorage whenever they change
  const saveMessages = useCallback(async (newMessages) => {
    if (user) {
      try {
        const messagesArray = Array.from(newMessages.entries());
        await AsyncStorage.setItem(
          `${MESSAGES_STORAGE_KEY}_${user.username}`,
          JSON.stringify(messagesArray)
        );
      } catch (err) {
        console.error('Error saving messages:', err);
      }
    }
  }, [user]);

  // Update messages and persist them
  const updateMessages = useCallback((updater) => {
    setMessages(prev => {
      const newMessages = updater(prev);
      // Persist to storage
      if (user) {
        try {
          const messagesArray = Array.from(newMessages.entries());
          AsyncStorage.setItem(
            `${MESSAGES_STORAGE_KEY}_${user.username}`,
            JSON.stringify(messagesArray)
          ).catch(err => console.error('Error saving messages:', err));
        } catch (err) {
          console.error('Error saving messages:', err);
        }
      }
      return newMessages;
    });
  }, [user]);

  const value = {
    user,
    isLoading,
    error,
    logoutReason,
    isAuthenticated: !!user,
    login,
    logout,
    clearError,
    clearLogoutReason,
    messages,
    updateMessages,
    saveMessages,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
