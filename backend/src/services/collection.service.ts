import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Collection, type CollectionDocument } from '../models/collection.schema';
import type { BatchOperationResult, BatchItemResult } from '../types/interfaces';

@Injectable()
export class CollectionService {
  constructor(@InjectModel(Collection.name) private readonly collectionModel: Model<CollectionDocument>) {}

  findAll() {
    return this.collectionModel.find().sort({ createdAt: -1 }).exec();
  }

  create(payload: Partial<Collection>) {
    return this.collectionModel.create(payload);
  }

  addAsset(collectionId: string, assetId: string) {
    return this.collectionModel
      .findByIdAndUpdate(collectionId, { $addToSet: { assetIds: new Types.ObjectId(assetId) } }, { new: true })
      .exec();
  }

  async batchAddAssets(collectionId: string, assetIds: string[]): Promise<BatchOperationResult> {
    const results: BatchItemResult[] = [];
    const collection = await this.collectionModel.findById(collectionId).exec();
    if (!collection) {
      return {
        total: assetIds.length,
        successCount: 0,
        failureCount: assetIds.length,
        results: assetIds.map(id => ({ id, success: false, message: '收藏夹不存在' })),
      };
    }
    for (const assetId of assetIds) {
      try {
        const updated = await this.collectionModel
          .findByIdAndUpdate(collectionId, { $addToSet: { assetIds: new Types.ObjectId(assetId) } }, { new: true })
          .exec();
        if (!updated) {
          results.push({ id: assetId, success: false, message: '收藏夹不存在' });
        } else {
          results.push({ id: assetId, success: true, message: '已加入收藏夹' });
        }
      } catch (error) {
        results.push({ id: assetId, success: false, message: error instanceof Error ? error.message : '加入失败' });
      }
    }
    const successCount = results.filter(r => r.success).length;
    return {
      total: assetIds.length,
      successCount,
      failureCount: assetIds.length - successCount,
      results,
    };
  }
}
