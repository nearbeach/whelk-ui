// validation/rules/Email.ts
import {URL, type ValidationRuleInterface} from "../../types";

export const url = (message = 'Enter a valid url'): ValidationRuleInterface => {
    // const rule: ValidationRuleInterface = (value: unknown) => pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, mesasg);
    const rule: ValidationRuleInterface = (value: unknown) => {
        if (typeof value !== "string") {
            // Non string items are not emails
            return message;
        }

        const pattern = /^(https?:\/\/)(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?\.)+[\p{L}]{2,63}(?::\d{2,5})?(?:[/?#][^\s]*)?$/iu;
        return pattern.test(value) || message;
    }
    rule._type = URL;
    return rule;
}