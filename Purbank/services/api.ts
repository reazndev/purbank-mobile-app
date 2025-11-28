const API_BASE_URL = 'http://172.18.187.16:8080/api/v1';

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
    console.log('API: Registration Start', { contractNumber: data.vertragsnummer });
    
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
      console.log('API Response:', result);
      
      return {
        success: true,
        emailVerifyToken: result.emailVerifyToken || result.token || result.data?.emailVerifyToken,
      };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  async verifyEmail(data: VerifyEmailRequest): Promise<VerifyEmailResponse> {
    console.log('API: Verify Email', { token: data.emailVerifyToken.substring(0, 10) + '...', code: data.emailCode });
    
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
      console.log('API Response:', result);
      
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
      console.error('API Error:', error);
      throw error;
    }
  },

  async resendEmail(data: ResendEmailRequest): Promise<ResendEmailResponse> {
    console.log('API: Resend Email', { token: data.emailVerifyToken.substring(0, 10) + '...' });
    
    try {
      const response = await fetch(`${API_BASE_URL}/mobile/registration/resend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          emailVerifyToken: data.emailVerifyToken,
        }),
      });

      const result = await response.json();
      console.log('API Response:', result);
      
      return {
        success: result.success || response.ok,
        message: result.message || 'Email sent',
      };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  async completeRegistration(data: CompleteRegistrationRequest): Promise<CompleteRegistrationResponse> {
    console.log('API: Complete Registration', { 
      token: data.completeToken.substring(0, 10) + '...', 
      deviceName: data.deviceName,
      publicKeyLength: data.publicKey?.length || 0,
      publicKeyPreview: data.publicKey?.substring(0, 80) + '...'
    });
    
    try {
      const requestBody = {
        completeToken: data.completeToken,
        publicKey: data.publicKey,
        deviceName: data.deviceName,
      };
      
      console.log('Sending request to:', `${API_BASE_URL}/mobile/registrations/complete`);
      console.log('Request body keys:', Object.keys(requestBody));
      
      const response = await fetch(`${API_BASE_URL}/mobile/registrations/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Response status:', response.status, response.statusText);
      const result = await response.json();
      console.log('API Response:', result);
      
      return {
        success: result.success || response.ok,
        message: result.message || 'Registration complete',
        userId: result.userId || result.data?.userId,
      };
    } catch (error) {
      console.error('API Error:', error);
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
