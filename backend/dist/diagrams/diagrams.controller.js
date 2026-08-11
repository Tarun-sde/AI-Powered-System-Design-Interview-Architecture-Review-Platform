"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiagramsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const current_user_decorator_1 = require("../auth/current-user.decorator");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const projects_repository_1 = require("../projects/projects.repository");
const diagrams_repository_1 = require("./diagrams.repository");
const dto_1 = require("./dto");
const graph_1 = require("./graph");
let DiagramsController = class DiagramsController {
    diagrams;
    projects;
    constructor(diagrams, projects) {
        this.diagrams = diagrams;
        this.projects = projects;
    }
    list(user, projectId) {
        return this.diagrams.listByProject(projectId, user.id);
    }
    async create(user, projectId, dto) {
        if (!(await this.projects.findOwned(projectId, user.id))) {
            throw new common_1.NotFoundException();
        }
        return this.diagrams.create(projectId, dto.name ?? 'Untitled');
    }
    async get(user, id) {
        const diagram = await this.diagrams.findOwned(id, user.id);
        if (!diagram)
            throw new common_1.NotFoundException();
        return diagram;
    }
    async update(user, id, dto) {
        const graph = dto.graph === undefined ? undefined : (0, graph_1.validateGraph)(dto.graph);
        const diagram = await this.diagrams.update(id, user.id, {
            name: dto.name,
            graph,
        });
        if (!diagram)
            throw new common_1.NotFoundException();
        return diagram;
    }
    async remove(user, id) {
        if (!(await this.diagrams.delete(id, user.id)))
            throw new common_1.NotFoundException();
    }
};
exports.DiagramsController = DiagramsController;
__decorate([
    (0, common_1.Get)('projects/:projectId/diagrams'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('projectId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], DiagramsController.prototype, "list", null);
__decorate([
    (0, common_1.Post)('projects/:projectId/diagrams'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('projectId', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.CreateDiagramDto]),
    __metadata("design:returntype", Promise)
], DiagramsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('diagrams/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DiagramsController.prototype, "get", null);
__decorate([
    (0, common_1.Patch)('diagrams/:id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, dto_1.UpdateDiagramDto]),
    __metadata("design:returntype", Promise)
], DiagramsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('diagrams/:id'),
    (0, common_1.HttpCode)(204),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], DiagramsController.prototype, "remove", null);
exports.DiagramsController = DiagramsController = __decorate([
    (0, swagger_1.ApiTags)('diagrams'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [diagrams_repository_1.DiagramsRepository,
        projects_repository_1.ProjectsRepository])
], DiagramsController);
//# sourceMappingURL=diagrams.controller.js.map