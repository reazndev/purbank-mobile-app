/**
 * Mock API Service for Registration Flow
 * Simulates backend behavior for development and testing
 */

// Types
export interface RegistrationStartRequest {
  vertragsnummer: string;
  registrationCode: string;
}

export interface RegistrationStartResponse {
  success: boolean;
  emailVerifyToken: string;
}

export interface VerifyEmailRequest {
  emailVerifyToken: string;
  emailCode: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  completeToken?: string;
  attemptsRemaining?: number;
  message?: string;
}

export interface ResendEmailRequest {
  emailVerifyToken: string;
}

export interface ResendEmailResponse {
  success: boolean;
  message?: string;
}

export interface CompleteRegistrationRequest {
  completeToken: string;
  publicKey: string;
}

export interface CompleteRegistrationResponse {
  success: boolean;
  message: string;
  userId?: string;
}

// Mock database for testing
const mockDatabase = {
  validCodes: new Map<string, { vertragsnummer: string; email: string; used: boolean }>([
    ['ABC1234567', { vertragsnummer: '123456', email: 'user@example.com', used: false }],
    ['TEST123456', { vertragsnummer: '654321', email: 'test@purbank.ch', used: false }],
  ]),
  emailTokens: new Map<string, { 
    emailCode: string; 
    attempts: number; 
    resendUsed: boolean; 
    createdAt: number;
    isValid: boolean;
  }>(),
  completeTokens: new Map<string, { createdAt: number; used: boolean }>(),
};

// Helper functions
const simulateNetworkDelay = (ms: number = 800): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const generateMockToken = (length: number = 64): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const generateEmailCode = (): string => {
  return Math.floor(10000000 + Math.random() * 90000000).toString();
};

/**
 * Mock API Implementation
 */
export const mockApi = {
  /**
   * Start registration process
   * POST /api/v1/mobile/registrations/start
   * 
   * Always returns success with token (security measure)
   * Only valid codes trigger actual email
   */
  async registrationStart(data: RegistrationStartRequest): Promise<RegistrationStartResponse> {
    console.log('🔵 Mock API: Registration Start', data);
    await simulateNetworkDelay(800);

    const emailVerifyToken = generateMockToken(64);
    
    // Check if registration code is valid
    const registrationData = mockDatabase.validCodes.get(data.registrationCode);
    
    if (registrationData && 
        !registrationData.used && 
        registrationData.vertragsnummer === data.vertragsnummer) {
      
      // Valid code - generate real email code and store
      const emailCode = generateEmailCode();
      mockDatabase.emailTokens.set(emailVerifyToken, {
        emailCode,
        attempts: 0,
        resendUsed: false,
        createdAt: Date.now(),
        isValid: true,
      });
      
      console.log(`✅ Valid code - Email sent to ${registrationData.email}`);
      console.log(`📧 Email Code (for testing): ${emailCode}`);
      
      // Mark registration code as used
      registrationData.used = true;
    } else {
      // Invalid code - create dummy token but don't save valid data
      mockDatabase.emailTokens.set(emailVerifyToken, {
        emailCode: '00000000', // Impossible to guess
        attempts: 0,
        resendUsed: false,
        createdAt: Date.now(),
        isValid: false, // Mark as invalid
      });
      
      console.log('❌ Invalid code - Dummy token created (no email sent)');
    }

    // Always return success (security measure)
    return {
      success: true,
      emailVerifyToken,
    };
  },

  /**
   * Verify email code
   * POST /api/v1/mobile/registrations/verify
   * 
   * Max 3 attempts, then invalidated
   */
  async verifyEmail(data: VerifyEmailRequest): Promise<VerifyEmailResponse> {
    console.log('🔵 Mock API: Verify Email', { token: data.emailVerifyToken.substring(0, 10) + '...', code: data.emailCode });
    await simulateNetworkDelay(600);

    const tokenData = mockDatabase.emailTokens.get(data.emailVerifyToken);

    if (!tokenData) {
      return {
        success: false,
        message: 'Invalid or expired token',
      };
    }

    // Check if token expired (15 minutes)
    const isExpired = Date.now() - tokenData.createdAt > 15 * 60 * 1000;
    if (isExpired) {
      return {
        success: false,
        message: 'Token expired',
      };
    }

    // Check if token was created from invalid registration
    if (!tokenData.isValid) {
      tokenData.attempts++;
      const attemptsRemaining = 3 - tokenData.attempts;
      
      if (attemptsRemaining <= 0) {
        mockDatabase.emailTokens.delete(data.emailVerifyToken);
        return {
          success: false,
          message: 'Registration invalidated due to too many attempts',
        };
      }

      return {
        success: false,
        attemptsRemaining,
        message: 'Invalid code',
      };
    }

    // Verify code
    if (data.emailCode === tokenData.emailCode) {
      // Success - generate complete token
      const completeToken = generateMockToken(64);
      mockDatabase.completeTokens.set(completeToken, {
        createdAt: Date.now(),
        used: false,
      });

      console.log('✅ Email verified successfully');
      console.log(`🔑 Complete Token: ${completeToken.substring(0, 20)}...`);

      return {
        success: true,
        completeToken,
      };
    } else {
      // Wrong code
      tokenData.attempts++;
      const attemptsRemaining = 3 - tokenData.attempts;

      console.log(`❌ Wrong code. Attempts remaining: ${attemptsRemaining}`);

      if (attemptsRemaining <= 0) {
        // Invalidate registration
        mockDatabase.emailTokens.delete(data.emailVerifyToken);
        return {
          success: false,
          message: 'Registration invalidated due to too many attempts',
        };
      }

      return {
        success: false,
        attemptsRemaining,
        message: 'Invalid code',
      };
    }
  },

  /**
   * Resend email code
   * POST /api/v1/mobile/registration/resend
   * 
   * Only allowed once per token
   */
  async resendEmail(data: ResendEmailRequest): Promise<ResendEmailResponse> {
    console.log('🔵 Mock API: Resend Email', { token: data.emailVerifyToken.substring(0, 10) + '...' });
    await simulateNetworkDelay(500);

    const tokenData = mockDatabase.emailTokens.get(data.emailVerifyToken);

    if (!tokenData) {
      return {
        success: false,
        message: 'Invalid or expired token',
      };
    }

    if (tokenData.resendUsed) {
      return {
        success: false,
        message: 'Resend already used',
      };
    }

    if (!tokenData.isValid) {
      // Don't send email for invalid registrations, but return success
      tokenData.resendUsed = true;
      return {
        success: true,
        message: 'Email sent',
      };
    }

    // Mark resend as used
    tokenData.resendUsed = true;

    console.log('✅ Email resent');
    console.log(`📧 Email Code (for testing): ${tokenData.emailCode}`);

    return {
      success: true,
      message: 'Email sent',
    };
  },

  /**
   * Complete registration with public key
   * POST /api/v1/mobile/registrations/complete
   * 
   * Stores public key and finalizes registration
   */
  async completeRegistration(data: CompleteRegistrationRequest): Promise<CompleteRegistrationResponse> {
    console.log('🔵 Mock API: Complete Registration', { token: data.completeToken.substring(0, 10) + '...' });
    await simulateNetworkDelay(1000);

    const tokenData = mockDatabase.completeTokens.get(data.completeToken);

    if (!tokenData) {
      return {
        success: false,
        message: 'Invalid or expired token',
      };
    }

    if (tokenData.used) {
      return {
        success: false,
        message: 'Token already used',
      };
    }

    // Check if token expired (1 hour)
    const isExpired = Date.now() - tokenData.createdAt > 60 * 60 * 1000;
    if (isExpired) {
      return {
        success: false,
        message: 'Token expired',
      };
    }

    // Mark token as used
    tokenData.used = true;

    // Generate mock user ID
    const userId = `mock_user_${Date.now()}`;

    console.log('✅ Registration completed successfully');
    console.log(`👤 User ID: ${userId}`);
    console.log(`🔐 Public Key stored (${data.publicKey.length} bytes)`);

    return {
      success: true,
      message: 'Registration complete',
      userId,
    };
  },
};

/**
 * Validation helpers
 */
export const validators = {
  isValidVertragsnummer: (value: string): boolean => {
    return /^\d{6,10}$/.test(value);
  },

  isValidRegistrationCode: (value: string): boolean => {
    return /^[A-Z0-9]{10}$/.test(value);
  },

  isValidEmailCode: (value: string): boolean => {
    return /^\d{8}$/.test(value);
  },
};

/**
 * Test data for development
 */
export const testData = {
  validCombinations: [
    { vertragsnummer: '123456', registrationCode: 'ABC1234567', email: 'user@example.com' },
    { vertragsnummer: '654321', registrationCode: 'TEST123456', email: 'test@purbank.ch' },
  ],
  invalidCombinations: [
    { vertragsnummer: '999999', registrationCode: 'INVALID123' },
    { vertragsnummer: '123456', registrationCode: 'WRONGCODE1' },
  ],
};
