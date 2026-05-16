import {
  AnyKeys,
  CreateOptions,
  DeleteResult,
  FlattenMaps,
  HydratedDocument,
  Model,
  MongooseUpdateQueryOptions,
  PopulateOptions,
  ProjectionType,
  QueryFilter,
  QueryOptions,
  ReturnsNewDoc,
  Types,
  UpdateQuery,
  UpdateResult,
} from "mongoose";
import { UpdateWithAggregationPipeline } from "mongoose";
import { MongooseBaseQueryOptions } from "mongoose";
import { IPaginate } from "../../common/interface";

abstract class DBRepo<TRawDoc> {
  constructor(protected readonly model: Model<TRawDoc>) {}

  async create({
    data,
  }: {
    data: AnyKeys<TRawDoc>;
  }): Promise<HydratedDocument<TRawDoc>>;
  async create({
    data,
    options,
  }: {
    data: Partial<TRawDoc>[];
    options?: CreateOptions | undefined;
  }): Promise<HydratedDocument<TRawDoc>[]>;

  async create({
    data,
    options,
  }: {
    data: Partial<TRawDoc>[] | Partial<TRawDoc>;
    options?: CreateOptions | undefined;
  }): Promise<HydratedDocument<TRawDoc>[] | HydratedDocument<TRawDoc>> {
    return await this.model.create(data as any, options);
  }

  async insertMany({
    data,
  }: {
    data: AnyKeys<TRawDoc>[];
  }): Promise<HydratedDocument<TRawDoc>[]> {
    return (await this.model.insertMany(data)) as HydratedDocument<TRawDoc>[];
  }

  async createOne({
    data,
    options,
  }: {
    data: Partial<TRawDoc>;
    options?: CreateOptions | undefined;
  }): Promise<HydratedDocument<TRawDoc>> {
    const doc = await this.create({ data: [data], options });
    return doc as HydratedDocument<TRawDoc>;
  }

  // find methods

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDoc>;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?:
      | (QueryOptions<TRawDoc> & { lean?: false })
      | null
      | undefined; /*& mongodb.Abortable */
  }): Promise<HydratedDocument<TRawDoc>>;
  async findOne({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDoc>;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?:
      | (QueryOptions<TRawDoc> & { lean?: true })
      | null
      | undefined; /*& mongodb.Abortable */
  }): Promise<FlattenMaps<TRawDoc>>;
  async findOne({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDoc>;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?: QueryOptions<TRawDoc> | null | undefined; /*& mongodb.Abortable */
  }): Promise<HydratedDocument<TRawDoc> | FlattenMaps<TRawDoc> | null> {
    const doc = this.model.findOne(filter, projection);
    if (options?.lean) doc.lean(options?.lean);
    if (options?.populate) doc.populate(options?.populate as PopulateOptions[]);
    return (await doc.exec()) as unknown as
      | HydratedDocument<TRawDoc>
      | FlattenMaps<TRawDoc>
      | null;
  }

  async find({
    filter,
    projection,
    options,
  }: {
    filter?: QueryFilter<TRawDoc>;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?: QueryOptions<TRawDoc> | null | undefined; /*& mongodb.Abortable */
  }): Promise<HydratedDocument<TRawDoc>[]> {
    const doc = this.model.find(filter, projection);
    if (options?.lean) doc.lean(options?.lean);
    if (options?.skip) doc.skip(options?.skip);
    if (options?.limit) doc.limit(options?.limit);
    if (options?.populate) doc.populate(options?.populate as PopulateOptions[]);
    return await doc.exec();
  }

  async pagination({
    filter,
    projection,
    options = {},
    page,
    size,
  }: {
    filter?: QueryFilter<TRawDoc>;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?: QueryOptions<TRawDoc>; /*& mongodb.Abortable */
    page?: number | string | undefined;
    size?: number | string | undefined;
  }): Promise<IPaginate<TRawDoc>> {
    let count: number = -1;
    if (Number(page) > 0) {
      page = parseInt(page as string);
      size = parseInt(size as string);
      options.skip = (page - 1) * size;
      options.limit = size;
      count = await this.model.countDocuments(filter || {});
    }
    const docs = await this.find({ filter: filter || {}, projection, options });
    return {
      docs,
      ...(Number(page) > 0
        ? {
            currentPage: parseInt(page as string),
            size: parseInt(size as string),
            totalPages: Math.ceil(count / parseInt(size as string)),
          }
        : {}),
    };
  }

  async findById({
    _id,
    projection,
    options,
  }: {
    _id?: Types.ObjectId;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?:
      | (QueryOptions<TRawDoc> & { lean?: false })
      | null
      | undefined; /*& mongodb.Abortable */
  }): Promise<HydratedDocument<TRawDoc>>;
  async findById({
    _id,
    projection,
    options,
  }: {
    _id?: Types.ObjectId;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?:
      | (QueryOptions<TRawDoc> & { lean?: true })
      | null
      | undefined; /*& mongodb.Abortable */
  }): Promise<FlattenMaps<TRawDoc>>;
  async findById({
    _id,
    projection,
    options,
  }: {
    _id?: Types.ObjectId;
    projection?: ProjectionType<TRawDoc> | null | undefined;
    options?: QueryOptions<TRawDoc> | null | undefined; /*& mongodb.Abortable */
  }): Promise<HydratedDocument<TRawDoc> | FlattenMaps<TRawDoc> | null> {
    const doc = this.model.findById(_id, projection);
    if (options?.lean) doc.lean(options?.lean);
    if (options?.populate) doc.populate(options?.populate as PopulateOptions[]);
    return (await doc.exec()) as unknown as
      | HydratedDocument<TRawDoc>
      | FlattenMaps<TRawDoc>
      | null;
  }

  async updateOne({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDoc>;
    update: UpdateQuery<TRawDoc> | UpdateWithAggregationPipeline;
    options?: MongooseUpdateQueryOptions<TRawDoc> | null; /*mongodb.UpdateOptions &*/
  }): Promise<UpdateResult | HydratedDocument<TRawDoc>> {
    return this.model.updateOne(filter, update, options);
  }

  async updateMany({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<TRawDoc>;
    update: UpdateQuery<TRawDoc> | UpdateWithAggregationPipeline;
    options?: MongooseUpdateQueryOptions<TRawDoc> | null; /*mongodb.UpdateOptions &*/
  }): Promise<UpdateResult> {
    return this.model.updateMany(filter, update, options);
  }

  async deleteOne({
    filter,
    options,
  }: {
    filter: QueryFilter<TRawDoc>;
    options?: MongooseBaseQueryOptions<TRawDoc> | null; /*mongodb.DeleteOptions &*/
  }): Promise<DeleteResult> {
    return this.model.deleteOne(filter, options);
  }

  async deleteMany({
    filter,
    options,
  }: {
    filter: QueryFilter<TRawDoc>;
    options?: MongooseBaseQueryOptions<TRawDoc> | null; /*mongodb.DeleteOptions &*/
  }): Promise<DeleteResult> {
    return this.model.deleteMany(filter, options);
  }

  async findOneAndUpdate({
    filter,
    update,
    options = { returnDocument: "after" },
    populate = []
  }: {
    filter?: QueryFilter<TRawDoc>;
    update?: UpdateQuery<TRawDoc>;
    options?: QueryOptions<TRawDoc> & ReturnsNewDoc | null;
    populate?: PopulateOptions[]
  }): Promise<HydratedDocument<TRawDoc> | null> {
    if (Array.isArray(update)) {
      update.push({$set:{ __v: {$add: ["$__v",1]}}})
      return await this.model.findOneAndUpdate(filter,update,{...options, updatePipeline:true}).populate(populate)
    }
    return await this.model.findOneAndUpdate(
      filter,
      { ...update, $inc: { __v: 1 } },
      options,
    ).populate(populate);
  }

  async findOneAndDelete({
    filter,
  }: {
    filter?: QueryFilter<TRawDoc>;
  }): Promise<HydratedDocument<TRawDoc> | null> {
    return this.model.findOneAndDelete(filter);
  }

  async findByIdAndUpdate({
    id,
    update,
    options,
  }: {
    id?: Types.ObjectId;
    update?: UpdateQuery<TRawDoc>;
    options?: (QueryOptions<TRawDoc> & { lean: true }) | null;
  }): Promise<HydratedDocument<TRawDoc>>;
  async findByIdAndUpdate({
    id,
    update,
    options,
  }: {
    id?: Types.ObjectId;
    update?: UpdateQuery<TRawDoc>;
    options?: (QueryOptions<TRawDoc> & { lean: false }) | null;
  }): Promise<FlattenMaps<TRawDoc>>;

  async findByIdAndUpdate({
    id,
    update,
    options = { new: true },
  }: {
    id?: Types.ObjectId | any;
    update?: UpdateQuery<TRawDoc>;
    options?: QueryOptions<TRawDoc> | null;
  }): Promise<(FlattenMaps<TRawDoc> | HydratedDocument<TRawDoc>) | null> {
    const doc = this.model.findByIdAndUpdate(
      id,
      { ...update, $inc: { __v: 1 } },
      options,
    );
    if (options?.lean) doc.lean(options?.lean);
    if (options?.populate) doc.populate(options?.populate as PopulateOptions[]);
    return await doc.exec();
  }

  async findByIdAndDelete({
    id,
    options,
  }: {
    id?: Types.ObjectId | any;
    options?: (QueryOptions<TRawDoc> & { lean: true }) | null;
  }): Promise<HydratedDocument<TRawDoc>>;
  async findByIdAndDelete({
    id,
    options,
  }: {
    id?: Types.ObjectId | any;
    options?: (QueryOptions<TRawDoc> & { lean: false }) | null;
  }): Promise<FlattenMaps<TRawDoc>>;

  async findByIdAndDelete({
    id,
    options,
  }: {
    id?: Types.ObjectId | any;
    options?: QueryOptions<TRawDoc> | null;
  }): Promise<(FlattenMaps<TRawDoc> | HydratedDocument<TRawDoc>) | null> {
    const doc = this.model.findByIdAndDelete(id, options);
    if (options?.lean) doc.lean(options?.lean);
    if (options?.populate) doc.populate(options?.populate as PopulateOptions[]);
    return await doc.exec();
  }
}

export default DBRepo;
