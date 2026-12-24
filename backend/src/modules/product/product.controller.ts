import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, UploadedFiles, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileFieldsInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { ProductService } from "./product.service";
import { CreateProductDto, ProductQueryDto, UpdateProductDto } from "./dto/product.dto";
import { JwtGuard } from "@/common/guard/jwt.guard";
import { ApprovedSellerGuard } from "@/common/guard/approved-seller.guard";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { AuthUser } from "@/common/interfaces/auth-user.interface";
import { StorageService } from "@/providers/storage/local/storage.service";
import { ALLOWED_IMAGE_TYPES, MAX_GALLERY_PHOTOS } from "@/common/constants/upload.constants";
import { UpdateGalleryDto } from "@/common/validations/gallery.dto";

@Controller("products")
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly storageService: StorageService,
  ) {}

  @Get()
  async getProducts(@Query() query: ProductQueryDto) {
    return await this.productService.getProducts(query);
  }

  @Get("my")
  @UseGuards(JwtGuard, ApprovedSellerGuard)
  async getMyProducts(@CurrentUser() user: AuthUser) {
    return await this.productService.getMyProducts(user.id);
  }

  @Get(":id")
  async getProduct(@Param("id", ParseUUIDPipe) id: string) {
    return await this.productService.getProduct(id);
  }

  @Post()
  @UseGuards(JwtGuard, ApprovedSellerGuard)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: "image", maxCount: 1 },
      { name: "gallery", maxCount: MAX_GALLERY_PHOTOS - 1 },
    ]),
  )
  async createProduct(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateProductDto,
    @UploadedFiles() files?: { image?: Express.Multer.File[]; gallery?: Express.Multer.File[] },
  ) {
    const photos = [...(files?.image ?? []), ...(files?.gallery ?? [])].map((file) =>
      this.storageService.save(file, "products", ALLOWED_IMAGE_TYPES),
    );
    return await this.productService.createProduct(user.id, dto, photos);
  }

  @Patch(":id/gallery")
  @UseGuards(JwtGuard)
  @UseInterceptors(FilesInterceptor("photos", MAX_GALLERY_PHOTOS))
  async updateGallery(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateGalleryDto,
    @UploadedFiles() photos?: Express.Multer.File[],
  ) {
    return await this.productService.updateGallery(id, user, dto, photos ?? []);
  }

  @Patch(":id")
  @UseGuards(JwtGuard, ApprovedSellerGuard)
  async updateProduct(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateProductDto,
  ) {
    return await this.productService.updateProduct(id, user.id, dto);
  }
}
