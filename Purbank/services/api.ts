const API_BASE_URL = 'http://192.168.178.112:8080/api/v1'; // need to change this later to purbank/api 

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
  deviceName: string;
}

export interface CompleteRegistrationResponse {
  success: boolean;
  message: string;
  userId?: string;
}

export const api = {
  async registrationStart(data: RegistrationStartRequest): Promise<RegistrationStartResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/mobile/registrations/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contractNumber: data.vertragsnummer,
          registrationCode: data.registrationCode,
        }),
      });

      const result = await response.json();
      
      return {
        success: true,
        emailVerifyToken: result.emailVerifyToken || result.token || result.data?.emailVerifyToken,
      };
    } catch (error) {
      throw error;
    }
  },

  async verifyEmail(data: VerifyEmailRequest): Promise<VerifyEmailResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/mobile/registrations/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailVerifyToken: data.emailVerifyToken,
          emailCode: data.emailCode,
        }),
      });

      const result = await response.json();
      
      if (response.ok || result.success || result.completeToken) {
        return {
          success: true,
          completeToken: result.completeToken || result.token || result.data?.completeToken || result.data,
        };
      } else {
        return {
          success: false,
          attemptsRemaining: result.attemptsRemaining ?? result.data?.attemptsRemaining,
          message: result.message || result.error || 'Invalid code',
        };
      }
    } catch (error) {
      throw error;
    }
  },

  async resendEmail(data: ResendEmailRequest): Promise<ResendEmailResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/mobile/registrations/resend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailVerifyToken: data.emailVerifyToken,
        }),
      });

      const result = await response.json();
      
      return {
        success: result.success || response.ok,
        message: result.message || 'Email sent',
      };
    } catch (error) {
      throw error;
    }
  },

  async completeRegistration(data: CompleteRegistrationRequest): Promise<CompleteRegistrationResponse> {
    try {
      const requestBody = {
        completeToken: data.completeToken,
        publicKey: data.publicKey,
        deviceName: data.deviceName,
      };
      
      const response = await fetch(`${API_BASE_URL}/mobile/registrations/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      
      return {
        success: result.success || response.ok,
        message: result.message || 'Registration complete',
        userId: result.userId || result.data?.userId,
      };
    } catch (error) {
      throw error;
    }
  },

  async requestAuthorization(signedMessage: string): Promise<any> {
    try {
      const requestBody = {
        signedMobileVerify: signedMessage,
      };
      
      const response = await fetch(`${API_BASE_URL}/mobile/approve/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const text = await response.text();
        let errorMessage = text || 'No error message';
        
        // Provide helpful message for common errors
        if (response.status === 403) {
          errorMessage = 'Authorization failed. Please complete device registration first by going to Setup.';
        }
        
        throw new Error(`Server error (${response.status}): ${errorMessage}`);
      }

      const text = await response.text();
      if (!text) return {};
      
      try {
        return JSON.parse(text);
      } catch (e) {
        // If it's not JSON, return it as a description if it's a string
        return { description: text };
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error('Invalid response from server (not JSON)');
      }
      throw error;
    }
  },

  async approveAuthorization(signedMessage: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/mobile/approve/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          signedMobileVerify: signedMessage,
        }),
      });

      const text = await response.text();

      if (!response.ok) {
        throw new Error(`Server error (${response.status}): ${text}`);
      }

      if (!text) return { success: true };
      
      try {
        return JSON.parse(text);
      } catch (e) {
        return { success: true, message: text };
      }
    } catch (error) {
      throw error;
    }
  },

  async rejectAuthorization(signedMessage: string): Promise<any> {
    try {
      const response = await fetch(`${API_BASE_URL}/mobile/approve/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          signedMobileVerify: signedMessage,
        }),
      });

      const text = await response.text();

      if (!response.ok) {
        throw new Error(`Server error (${response.status}): ${text}`);
      }

      if (!text) return { success: true };
      
      try {
        return JSON.parse(text);
      } catch (e) {
        return { success: true, message: text };
      }
    } catch (error) {
      throw error;
    }
  },
};

export const validators = {
  isValidVertragsnummer: (value: string): boolean => {
    return /^\d{6,10}$/.test(value);
  },

  isValidRegistrationCode: (value: string): boolean => {
    return /^[A-Za-z0-9]{10}$/.test(value);
  },

  isValidEmailCode: (value: string): boolean => {
    return /^\d{8}$/.test(value);
  },
};