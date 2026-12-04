import { describe, expect, it } from 'vitest';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  it('should return "Hello World!"', () => {
    const appService = new AppService();
    const appController = new AppController(appService);

    expect(appController.getHello()).toBe('Hello World!');
  });
});