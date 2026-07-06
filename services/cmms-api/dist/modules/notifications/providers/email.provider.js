"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var EmailProvider_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailProvider = void 0;
const common_1 = require("@nestjs/common");
let EmailProvider = EmailProvider_1 = class EmailProvider {
    constructor() {
        this.logger = new common_1.Logger(EmailProvider_1.name);
    }
    async send(payload) {
        try {
            // TODO: integrate with SendGrid or AWS SES
            // const sg = new SendGrid(process.env.SENDGRID_API_KEY);
            // await sg.send({ to: payload.to, from: 'noreply@alphaerp.com', subject: payload.subject, html: payload.html });
            this.logger.log(`[EMAIL] To: ${payload.to.join(',')} | Subject: ${payload.subject}`);
            return true;
        }
        catch (error) {
            this.logger.error(`Email send failed: ${error.message}`);
            return false;
        }
    }
};
exports.EmailProvider = EmailProvider;
exports.EmailProvider = EmailProvider = EmailProvider_1 = __decorate([
    (0, common_1.Injectable)()
], EmailProvider);
//# sourceMappingURL=email.provider.js.map