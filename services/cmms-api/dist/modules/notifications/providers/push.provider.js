"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var PushProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PushProvider = void 0;
const common_1 = require("@nestjs/common");
let PushProvider = PushProvider_1 = class PushProvider {
    constructor() {
        this.logger = new common_1.Logger(PushProvider_1.name);
    }
    async send(payload) {
        try {
            // TODO: integrate Firebase Cloud Messaging
            // const admin = require('firebase-admin');
            // const message = { notification: { title: payload.title, body: payload.body }, tokens: payload.tokens };
            // await admin.messaging().sendEachForMulticast(message);
            this.logger.log(`[PUSH] To ${payload.tokens.length} devices | Title: ${payload.title}`);
            return true;
        }
        catch (error) {
            this.logger.error(`Push send failed: ${error.message}`);
            return false;
        }
    }
};
exports.PushProvider = PushProvider;
exports.PushProvider = PushProvider = PushProvider_1 = __decorate([
    (0, common_1.Injectable)()
], PushProvider);
//# sourceMappingURL=push.provider.js.map