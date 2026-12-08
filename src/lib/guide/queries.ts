import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Category,
  Neighborhood,
  Beach,
  Establishment,
  EstablishmentPhoto,
  Tip,
  Accommodation,
  EmergencyService,
} from "@/types/database";

export interface EstablishmentSummary extends Establishment {
  primary_photo_url: string | null;
  primary_category_name: string | null;
  primary_category_slug: string | null;
  neighborhood_name: string | null;
  neighborhood_slug: string | null;
  category_ids: string[];
}

function enrichEstablishment(
  est: Establishment & {
    establishment_photos?: EstablishmentPhoto[];
    establishment_categories?: { category_id: string }[];
    categories?: { name: string; slug: string } | null;
    neighborhoods?: { name: string; slug: string } | null;
  }
): EstablishmentSummary {
  const photos = (est.establishment_photos ?? []).sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order
  );
  const extraCats = (est.establishment_categories ?? []).map((c) => c.category_id);
  const category_ids = Array.from(new Set([est.primary_category_id, ...extraCats]));

  return {
    ...est,
    primary_photo_url: photos[0]?.url ?? null,
    primary_category_name: est.categories?.name ?? null,
    primary_category_slug: est.categories?.slug ?? null,
    neighborhood_name: est.neighborhoods?.name ?? null,
    neighborhood_slug: est.neighborhoods?.slug ?? null,
    category_ids,
  };
}

export async function getGuideHomeData() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      categories: [] as Category[],
      neighborhoods: [] as Neighborhood[],
      beaches: [] as Beach[],
      establishments: [] as EstablishmentSummary[],
      tips: [] as Tip[],
      accommodations: [] as Accommodation[],
      emergencies: [] as EmergencyService[],
    };
  }

  const [
    { data: categories },
    { data: neighborhoods },
    { data: beaches },
    { data: establishments },
    { data: tips },
    { data: accommodations },
    { data: emergencies },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("neighborhoods")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase.from("beaches").select("*").eq("is_active", true).order("name"),
    supabase
      .from("establishments")
      .select(
        "*, establishment_photos(*), establishment_categories(category_id), categories!establishments_primary_category_id_fkey(name, slug), neighborhoods!establishments_neighborhood_id_fkey(name, slug)"
      )
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("tips")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(6),
    supabase
      .from("accommodations")
      .select("*")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .limit(6),
    supabase
      .from("emergency_services")
      .select("*")
      .eq("is_active", true)
      .order("service_type"),
  ]);

  return {
    categories: (categories as Category[]) ?? [],
    neighborhoods: (neighborhoods as Neighborhood[]) ?? [],
    beaches: (beaches as Beach[]) ?? [],
    establishments: (establishments ?? []).map(enrichEstablishment),
    tips: (tips as Tip[]) ?? [],
    accommodations: (accommodations as Accommodation[]) ?? [],
    emergencies: (emergencies as EmergencyService[]) ?? [],
  };
}

export async function getCategoryPageData(slug: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!category) return null;

  const [{ data: extraLinks }, { data: allEstablishments }] = await Promise.all([
    supabase
      .from("establishment_categories")
      .select("establishment_id")
      .eq("category_id", category.id),
    supabase
      .from("establishments")
      .select(
        "*, establishment_photos(*), establishment_categories(category_id), categories!establishments_primary_category_id_fkey(name, slug), neighborhoods!establishments_neighborhood_id_fkey(name, slug)"
      )
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("name", { ascending: true }),
  ]);

  const extraIds = new Set((extraLinks ?? []).map((l) => l.establishment_id));
  const matching = (allEstablishments ?? [])
    .filter(
      (est) =>
        est.primary_category_id === category.id || extraIds.has(est.id)
    )
    .map(enrichEstablishment);

  return {
    category: category as Category,
    establishments: matching,
  };
}

export async function getNeighborhoodPageData(slug: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: neighborhood } = await supabase
    .from("neighborhoods")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!neighborhood) return null;

  const [
    { data: beachLinks },
    { data: regionLinks },
    { data: allEstablishments },
    { data: accommodations },
    { data: categories },
  ] = await Promise.all([
    supabase
      .from("neighborhood_beaches")
      .select("beaches(*)")
      .eq("neighborhood_id", neighborhood.id),
    supabase
      .from("establishment_regions")
      .select("establishment_id")
      .eq("neighborhood_id", neighborhood.id),
    supabase
      .from("establishments")
      .select(
        "*, establishment_photos(*), establishment_categories(category_id), categories!establishments_primary_category_id_fkey(name, slug), neighborhoods!establishments_neighborhood_id_fkey(name, slug)"
      )
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("name", { ascending: true }),
    supabase
      .from("accommodations")
      .select("*")
      .eq("neighborhood_id", neighborhood.id)
      .eq("status", "published"),
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
  ]);

  const extraIds = new Set((regionLinks ?? []).map((r) => r.establishment_id));
  const establishments = (allEstablishments ?? [])
    .filter(
      (est) => est.neighborhood_id === neighborhood.id || extraIds.has(est.id)
    )
    .map(enrichEstablishment);

  const beaches = (beachLinks ?? [])
    .map((item) => item.beaches as unknown as Beach | null)
    .filter((b): b is Beach => Boolean(b));

  return {
    neighborhood: neighborhood as Neighborhood,
    beaches,
    establishments,
    accommodations: (accommodations as Accommodation[]) ?? [],
    categories: (categories as Category[]) ?? [],
  };
}

export interface PublishedReviewItem {
  id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  author_name: string;
}

export interface EstablishmentFullDetail extends Establishment {
  primary_category: Category | null;
  additional_categories: Category[];
  neighborhood: Neighborhood | null;
  related_neighborhoods: Neighborhood[];
  related_beaches: Beach[];
  tags: string[];
  photos: EstablishmentPhoto[];
  reviews: PublishedReviewItem[];
  is_favorited: boolean;
  is_blocked_from_reviewing: boolean;
}

export async function getEstablishmentBySlug(
  slug: string,
  userId: string | null
): Promise<EstablishmentFullDetail | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: est } = await supabase
    .from("establishments")
    .select(
      "*, establishment_photos(*), establishment_tags(tag), establishment_categories(categories(*)), establishment_regions(neighborhoods(*), beaches(*)), categories!establishments_primary_category_id_fkey(*), neighborhoods!establishments_neighborhood_id_fkey(*)"
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!est) return null;

  const [
    { data: reviewsData },
    { data: favoriteData },
    { data: blockData },
    { data: profileBlockData },
  ] = await Promise.all([
    supabase
      .from("reviews")
      .select("id, user_id, rating, comment, created_at, profiles(full_name)")
      .eq("establishment_id", est.id)
      .eq("status", "published")
      .order("created_at", { ascending: false }),
    userId
      ? supabase
          .from("favorites")
          .select("id")
          .eq("user_id", userId)
          .eq("item_type", "establishment")
          .eq("item_id", est.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    userId
      ? supabase
          .from("establishment_review_blocks")
          .select("id")
          .eq("establishment_id", est.id)
          .eq("user_id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    userId
      ? supabase
          .from("profiles")
          .select("is_globally_review_blocked")
          .eq("id", userId)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const photos = ((est.establishment_photos as EstablishmentPhoto[]) ?? []).sort(
    (a, b) =>
      Number(b.is_primary) - Number(a.is_primary) ||
      a.display_order - b.display_order
  );

  const additional_categories = (
    (est.establishment_categories as { categories: Category | null }[]) ?? []
  )
    .map((item) => item.categories)
    .filter((c): c is Category => Boolean(c));

  const regions =
    (est.establishment_regions as {
      neighborhoods: Neighborhood | null;
      beaches: Beach | null;
    }[]) ?? [];

  const related_neighborhoods = regions
    .map((r) => r.neighborhoods)
    .filter((n): n is Neighborhood => Boolean(n));

  const related_beaches = regions
    .map((r) => r.beaches)
    .filter((b): b is Beach => Boolean(b));

  const tags = ((est.establishment_tags as { tag: string }[]) ?? []).map(
    (t) => t.tag
  );

  const reviews: PublishedReviewItem[] = (reviewsData ?? []).map((r) => {
    const profileObj = r.profiles as unknown as { full_name: string | null } | null;
    return {
      id: r.id,
      user_id: r.user_id,
      rating: r.rating,
      comment: r.comment,
      created_at: r.created_at,
      author_name: profileObj?.full_name?.trim() || "Viajante Jampa Experience",
    };
  });

  return {
    ...(est as Establishment),
    primary_category: (est.categories as unknown as Category | null) ?? null,
    additional_categories,
    neighborhood: (est.neighborhoods as unknown as Neighborhood | null) ?? null,
    related_neighborhoods,
    related_beaches,
    tags,
    photos,
    reviews,
    is_favorited: Boolean(favoriteData),
    is_blocked_from_reviewing: Boolean(
      blockData || profileBlockData?.is_globally_review_blocked
    ),
  };
}
