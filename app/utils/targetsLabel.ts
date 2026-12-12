// 通知や確認の文言で操作の対象を表す。1 件なら名前を、複数なら件数を示す
export function targetsLabel(resourceName: string, names: string[]) {
  return names.length === 1 ? `${resourceName}「${names[0]}」` : `${names.length} 件の${resourceName}`
}
