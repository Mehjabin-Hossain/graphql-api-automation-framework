export interface GraphQLErrorExtension {
  code?: string;
  [key: string]: unknown;
}

export interface GraphQLErrorResponse {
  message: string;
  path?: Array<string | number>;
  extensions?: GraphQLErrorExtension;
}

export interface GraphQLExecutionResult<TData> {
  data?: TData;
  errors?: GraphQLErrorResponse[];
  status: number;
  duration: number;
  headers: Headers;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}
