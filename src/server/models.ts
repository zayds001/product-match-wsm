import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize';
import type {
  PlayerLevelResult,
  ProductSelection,
  ProductType,
} from '../shared/engineering.js';
import { BUILTIN_MATERIALS } from '../shared/engineering.js';
import { getSequelize } from './db.js';

export class Player extends Model<InferAttributes<Player>, InferCreationAttributes<Player>> {
  declare playerId: string;
  declare fullName: string;
  declare recoveryCodeHash: string;
  declare currentLevel: CreationOptional<number>;
  declare completedLevels: CreationOptional<number[]>;
  declare badges: CreationOptional<string[]>;
  declare levelDesigns: CreationOptional<Record<string, ProductSelection>>;
  declare levelResults: CreationOptional<Record<string, PlayerLevelResult>>;
  declare attemptIds: CreationOptional<string[]>;
  declare certificateRef: CreationOptional<string | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export class EvaluationAttempt extends Model<
  InferAttributes<EvaluationAttempt>,
  InferCreationAttributes<EvaluationAttempt>
> {
  declare attemptId: string;
  declare playerId: string;
  declare level: number;
  declare productType: ProductType;
  declare selections: ProductSelection;
  declare totalCost: number;
  declare budget: number;
  declare remainingBudget: number;
  declare functionalityScore: number;
  declare materialQualityScore: number;
  declare costEfficiencyScore: number;
  declare wsmScore: number;
  declare targetWsm: number;
  declare passed: boolean;
  declare feedbackSummary: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export class Certificate extends Model<
  InferAttributes<Certificate>,
  InferCreationAttributes<Certificate>
> {
  declare certificateRef: string;
  declare playerId: string;
  declare playerName: string;
  declare averageWsm: number;
  declare totalCostSaved: number;
  declare levelResults: PlayerLevelResult[];
  declare completedAt: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export class Material extends Model<
  InferAttributes<Material>,
  InferCreationAttributes<Material>
> {
  declare id: string;
  declare productType: ProductType;
  declare name: string;
  declare category: string;
  declare cost: number;
  declare durability: number;
  declare weightGrams: number;
  declare sustainability: number;
  declare suitability: string;
  declare qualityDelta: number;
  declare functionalityDelta: number;
  declare description: string;
  declare swatchHex: string;
  declare isCustom: CreationOptional<boolean>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

let modelsRegisteredFor: Sequelize | null = null;

export function registerModels(sequelize: Sequelize): void {
  if (modelsRegisteredFor === sequelize) return;

  Player.init(
    {
      playerId: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false,
      },
      fullName: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      recoveryCodeHash: {
        type: DataTypes.STRING(128),
        allowNull: false,
        unique: true,
      },
      currentLevel: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      completedLevels: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      badges: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      levelDesigns: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },
      levelResults: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: {},
      },
      attemptIds: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      certificateRef: {
        type: DataTypes.STRING(64),
        allowNull: true,
        defaultValue: null,
      },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: 'Player',
      tableName: 'players',
      timestamps: true,
    }
  );

  EvaluationAttempt.init(
    {
      attemptId: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false,
      },
      playerId: {
        type: DataTypes.STRING(64),
        allowNull: false,
        references: {
          model: 'players',
          key: 'playerId',
        },
        onDelete: 'CASCADE',
      },
      level: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      productType: {
        type: DataTypes.STRING(24),
        allowNull: false,
      },
      selections: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      totalCost: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      budget: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      remainingBudget: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      functionalityScore: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      materialQualityScore: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      costEfficiencyScore: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      wsmScore: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      targetWsm: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      passed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
      },
      feedbackSummary: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: 'EvaluationAttempt',
      tableName: 'evaluation_attempts',
      timestamps: true,
    }
  );

  Certificate.init(
    {
      certificateRef: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false,
      },
      playerId: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true,
        references: {
          model: 'players',
          key: 'playerId',
        },
        onDelete: 'CASCADE',
      },
      playerName: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      averageWsm: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      totalCostSaved: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      levelResults: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      completedAt: {
        type: DataTypes.STRING(64),
        allowNull: false,
      },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: 'Certificate',
      tableName: 'certificates',
      timestamps: true,
    }
  );

  Material.init(
    {
      id: {
        type: DataTypes.STRING(80),
        primaryKey: true,
        allowNull: false,
      },
      productType: {
        type: DataTypes.STRING(24),
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      category: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      cost: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      durability: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      weightGrams: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sustainability: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      suitability: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      qualityDelta: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      functionalityDelta: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      swatchHex: {
        type: DataTypes.STRING(16),
        allowNull: false,
        defaultValue: '#2DCED9',
      },
      isCustom: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: 'Material',
      tableName: 'materials',
      timestamps: true,
    }
  );

  Player.hasMany(EvaluationAttempt, {
    foreignKey: 'playerId',
    sourceKey: 'playerId',
    as: 'attempts',
    onDelete: 'CASCADE',
  });
  EvaluationAttempt.belongsTo(Player, {
    foreignKey: 'playerId',
    targetKey: 'playerId',
    as: 'player',
  });

  Player.hasOne(Certificate, {
    foreignKey: 'playerId',
    sourceKey: 'playerId',
    as: 'certificate',
    onDelete: 'CASCADE',
  });
  Certificate.belongsTo(Player, {
    foreignKey: 'playerId',
    targetKey: 'playerId',
    as: 'player',
  });

  modelsRegisteredFor = sequelize;
}

let schemaSynced = false;
let syncPromise: Promise<void> | null = null;

export function ensureModelsRegistered(): Sequelize {
  const sequelize = getSequelize();
  registerModels(sequelize);
  return sequelize;
}

export async function syncDatabaseSchema(): Promise<void> {
  if (schemaSynced) return;
  if (!syncPromise) {
    syncPromise = (async () => {
      const sequelize = ensureModelsRegistered();
      await sequelize.authenticate();
      await sequelize.sync();
      await Material.bulkCreate(
        BUILTIN_MATERIALS.map((spec) => ({
          ...spec,
          isCustom: false,
        })),
        { ignoreDuplicates: true }
      );
      schemaSynced = true;
    })().catch((err) => {
      syncPromise = null;
      throw err;
    });
  }
  await syncPromise;
}

function isUndefinedTableError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { parent?: { code?: string }; original?: { code?: string }; code?: string };
  const pgCode = record.parent?.code ?? record.original?.code ?? record.code;
  return pgCode === '42P01';
}

export async function withDbModels<T>(op: () => Promise<T>): Promise<T> {
  ensureModelsRegistered();
  try {
    return await op();
  } catch (err) {
    if (!schemaSynced && isUndefinedTableError(err)) {
      await syncDatabaseSchema();
      return await op();
    }
    throw err;
  }
}
