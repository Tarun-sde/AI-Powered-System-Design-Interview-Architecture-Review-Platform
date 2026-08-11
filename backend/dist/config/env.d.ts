declare const _default: (() => {
    nodeEnv: string;
    port: number;
    databaseUrl: string;
    corsOrigin: string;
    jwtSecret: string;
    accessTtl: string;
    refreshTtlDays: number;
    cookieSecure: boolean;
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    nodeEnv: string;
    port: number;
    databaseUrl: string;
    corsOrigin: string;
    jwtSecret: string;
    accessTtl: string;
    refreshTtlDays: number;
    cookieSecure: boolean;
}>;
export default _default;
