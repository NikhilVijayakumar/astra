//src/common/repo/ServerResponse.ts
import type { ResponseSuccess, ResponseError } from './APITypes';
import { HttpStatusCode } from '../state/HttpStatusCode';

export class ServerResponse<T> {
  public isError: boolean = false;
  public isSuccess: boolean = false;
  public status: HttpStatusCode = HttpStatusCode.INTERNAL_SERVER_ERROR;
  public statusMessage: string = '';
  public data?: T;
  public errorCode?: string;

  private constructor() {}

  private static getSuccessInstance<T>(success: ResponseSuccess<T>) {
    const instance = new ServerResponse<T>();
    instance.isSuccess = true;
    instance.isError = false;
    instance.status = success.status;
    instance.statusMessage = success.statusMessage;
    instance.data = success.data;
    return instance;
  }

  private static getErrorInstance<T>(error: ResponseError) {
    const instance = new ServerResponse<T>();
    instance.isSuccess = false;
    instance.isError = true;
    instance.status = error.status;
    instance.statusMessage = error.statusMessage;
    instance.errorCode = error.errorCode;
    return instance;
  }

  public static success<T>(success: ResponseSuccess<T>): ServerResponse<T> {
    return ServerResponse.getSuccessInstance<T>(success);
  }

  static error<T>(error: ResponseError): ServerResponse<T> {
    return ServerResponse.getErrorInstance<T>(error);
  }
}
