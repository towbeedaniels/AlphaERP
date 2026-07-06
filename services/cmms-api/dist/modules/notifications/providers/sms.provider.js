"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var SmsProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmsProvider = void 0;
const common_1 = require("@nestjs/common");
let SmsProvider = SmsProvider_1 = class SmsProvider {
    constructor() {
        this.logger = new common_1.Logger(SmsProvider_1.name);
    }
    async send(payload) {
        try {
            // TODO: integrate with AfricasTalking for Nigeria
            // const at = new AfricasTalking({ username: process.env.AT_USERNAME, apiKey: process.env.AT_API_KEY });
            // await at.SMS.send({ to: [payload.to], message: payload.message, from: 'AlphaERP' });
            this.logger.log(`[SMS] To: ${payload.to} | Message: ${payload.message.substring(0, 50)}...`);
            return true;
        }
        catch (error) {
            this.logger.error(`SMS send failed: ${error.message}`);
            return false;
        }
    }
};
exports.SmsProvider = SmsProvider;
exports.SmsProvider = SmsProvider = SmsProvider_1 = __decorate([
    (0, common_1.Injectable)()
], SmsProvider);
//# sourceMappingURL=sms.provider.js.map