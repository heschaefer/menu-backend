import { IsNotEmpty, IsString, MaxLength,IsBoolean, IsOptional, IsNumber, Min, IsUUID, IsUrl } from "class-validator";

export class UpdateProductDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(60)
    name?: string;

    @IsOptional()
    @IsString()
    description?: string | null;

    @IsOptional()
    @IsNumber({maxDecimalPlaces: 2})
    @Min(0)
    price?: number;

    @IsOptional()
    @IsUUID()
    categoryId?: string | null;

    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @IsBoolean()
    vegetarian?: boolean;

    @IsOptional()
    @IsBoolean()
    isNew?: boolean;

    @IsOptional()
    @IsUrl({require_protocol: true})
    picture?: string | null;
}
